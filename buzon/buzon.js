// El buzón de Neverapp: por aquí se pasan los cambios los móviles de una misma casa. Todo llega ya cifrado con una llave que solo
// está en esos móviles (viaja en la invitación, nunca aquí): el buzón guarda sobres cerrados y no puede abrirlos.
// También entrega los avisos («Marta ha añadido leche»): son sobres cifrados para un móvil concreto y ya firmados. Los guarda como mucho unos
// minutos, para juntar lo que se añade seguido en uno solo, y se los da al servicio de avisos de ese móvil (Apple, Google o Mozilla).
// Cada casa es un objeto aparte. Si nadie la usa en 60 días, se borra sola; los datos de verdad viven en los móviles.
import { DurableObject } from 'cloudflare:workers';

const DIA = 864e5, CADUCA = 60 * DIA;
const TOPE = { sobre: 400_000, base: 1_900_000, foto: 600_000, sobres: 3000, fotos: 80, porVez: 400 };
// Los únicos sitios a los que se llevan avisos, y cuánto: 12 móviles por aviso y 200 avisos por casa y día.
const DE_AVISOS = /^https:\/\/(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.notify\.windows\.com)\//;
const AVISOS = { moviles: 12, dia: 200, espera: 60, tope: 5 * 60e3, porVez: 40 };
const json = (codigo, x) => new Response(JSON.stringify(x), { status: codigo, headers: { 'Content-Type': 'application/json' } });
const huella = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const esSobre = (x, tope) => typeof x === 'string' && x.length > 20 && x.length <= tope && /^[\w+/=-]+$/.test(x);

export default {
  async fetch(peticion, env) {
    const origen = peticion.headers.get('Origin') || '', vale = String(env.ORIGENES || '').split(' ').includes(origen);
    const cors = { 'Access-Control-Allow-Origin': vale ? origen : 'null', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const con = (r) => { const n = new Response(r.body, r); for (const [k, v] of Object.entries(cors)) n.headers.set(k, v); return n; };
    if (!vale) return con(json(403, { error: 'origen' }));
    if (peticion.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const m = /^\/v1\/([\w-]{20,44})(?:\/(base|foto)(?:\/([\w-]{6,40}))?)?$/.exec(new URL(peticion.url).pathname);
    const pase = /^Bearer ([\w-]{20,60})$/.exec(peticion.headers.get('Authorization') || '');
    if (!m || !pase) return con(json(400, { error: 'peticion' }));
    try { return con(await env.CASAS.get(env.CASAS.idFromName(m[1])).fetch(peticion)); } catch (e) { return con(json(500, { error: 'buzon' })); }
  }
};

export class Casa extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.meta = undefined; }

  // Una casa que no existe no deja rastro: las tablas se crean solo al estrenarla.
  leerMeta() {
    if (this.meta === undefined) {
      const hay = this.sql.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='meta'").toArray().length;
      this.meta = hay ? this.sql.exec('SELECT * FROM meta').toArray()[0] || null : null;
    }
    return this.meta;
  }
  estrenar(pase) {
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta (pase TEXT, era TEXT, seq INTEGER, base_seq INTEGER, base TEXT, cerrada INTEGER, visto INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS sobres (seq INTEGER PRIMARY KEY, datos TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS fotos (id TEXT PRIMARY KEY, datos BLOB)');
    this.sql.exec('DELETE FROM meta');
    this.sql.exec('INSERT INTO meta VALUES (?, ?, 0, 0, NULL, 0, 0)', pase, crypto.randomUUID().slice(0, 8));
    this.meta = undefined;
    return this.leerMeta();
  }
  cambiar(campos) {
    const k = Object.keys(campos);
    this.sql.exec(`UPDATE meta SET ${k.map((x) => x + ' = ?').join(', ')}`, ...Object.values(campos));
    Object.assign(this.meta, campos);
  }
  async usada() { // como mucho, una vez al día: apunta que se usa y retrasa el borrado
    if (Date.now() - this.meta.visto < DIA) return;
    this.cambiar({ visto: Date.now() });
    await this.despertador();
  }
  // Un solo despertador para dos cosas: el próximo aviso que toca llevar o, si no hay, el borrado por no usarse.
  async despertador() {
    const p = this.hayAvisos() ? this.sql.exec('SELECT min(cuando) AS c FROM avisos').one().c : null, borrado = this.meta.visto + CADUCA;
    await this.ctx.storage.setAlarm(p === null ? borrado : Math.min(p, borrado));
  }
  async alarm() {
    const meta = this.leerMeta();
    if (!meta) return;
    if (Date.now() >= meta.visto + CADUCA - 60e3) { await this.ctx.storage.deleteAll(); this.meta = null; this.conAvisos = undefined; return; }
    if (this.hayAvisos()) await this.repartir();
    await this.despertador();
  }

  /* Los avisos */
  hayAvisos() {
    if (this.conAvisos === undefined) this.conAvisos = !!this.sql.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='avisos'").toArray().length;
    return this.conAvisos;
  }
  // Cada aviso: { g: de qué va, de: qué móvil lo manda, espera: segundos, sobres: [{ u: a dónde, a: su pase, c: el sobre }] }. El mismo «g» del mismo
  // móvil sustituye al que aún no ha salido; sin sobres, lo anula.
  async apuntarAvisos(avisos) {
    if (!this.hayAvisos()) {
      this.sql.exec('CREATE TABLE IF NOT EXISTS avisos (clave TEXT PRIMARY KEY, primero INTEGER, cuando INTEGER, datos TEXT, veces INTEGER)');
      this.sql.exec('CREATE TABLE IF NOT EXISTS muertos (u TEXT PRIMARY KEY)');
      this.sql.exec('CREATE TABLE IF NOT EXISTS dia (dia INTEGER, n INTEGER)');
      this.conAvisos = true;
    }
    const t = Date.now(), hoy = Math.floor(t / DIA);
    for (const x of avisos) {
      const clave = x.de + ' ' + x.g, antes = this.sql.exec('SELECT primero FROM avisos WHERE clave = ?', clave).toArray()[0];
      if (!x.sobres.length) { this.sql.exec('DELETE FROM avisos WHERE clave = ?', clave); continue; }
      if (!antes) {
        const d = this.sql.exec('SELECT dia, n FROM dia').toArray()[0], n = d && d.dia === hoy ? d.n : 0;
        if (n >= AVISOS.dia) continue;
        this.sql.exec('DELETE FROM dia'); this.sql.exec('INSERT INTO dia VALUES (?, ?)', hoy, n + 1);
      }
      const primero = antes ? antes.primero : t;
      this.sql.exec('INSERT OR REPLACE INTO avisos VALUES (?, ?, ?, ?, 0)', clave, primero, Math.min(t + x.espera * 1000, primero + AVISOS.tope), JSON.stringify(x.sobres));
    }
    await this.despertador();
  }
  async repartir() {
    let quedan = AVISOS.porVez;
    for (const a of this.sql.exec('SELECT * FROM avisos WHERE cuando <= ? ORDER BY cuando', Date.now() + 500).toArray()) {
      const sobres = JSON.parse(a.datos);
      if (sobres.length > quedan) break;
      quedan -= sobres.length;
      const r = await Promise.all(sobres.map(async (s) => {
        try { return (await fetch(s.u, { method: 'POST', headers: { Authorization: s.a, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: Uint8Array.from(atob(s.c), (c) => c.charCodeAt(0)) })).status; } catch { return 599; }
      }));
      sobres.forEach((s, i) => { if (r[i] === 404 || r[i] === 410) this.sql.exec('INSERT OR IGNORE INTO muertos VALUES (?)', s.u); });
      const otraVez = sobres.filter((s, i) => r[i] === 429 || r[i] >= 500), ahora = this.sql.exec('SELECT datos FROM avisos WHERE clave = ?', a.clave).toArray()[0];
      if (!ahora || ahora.datos !== a.datos) continue; // mientras se llevaba, ese móvil lo ha cambiado por otro más nuevo: ese sale a su hora
      if (otraVez.length && a.veces < 2) this.sql.exec('UPDATE avisos SET cuando = ?, datos = ?, veces = veces + 1 WHERE clave = ?', Date.now() + 60e3, JSON.stringify(otraVez), a.clave);
      else this.sql.exec('DELETE FROM avisos WHERE clave = ?', a.clave);
    }
  }
  valeAviso(x) {
    const sitio = (u) => typeof u === 'string' && u.length < 1000 && (DE_AVISOS.test(u) || (!!this.env.PUSH_PRUEBAS && u.startsWith(this.env.PUSH_PRUEBAS)));
    return !!x && /^[\w-]{1,20}$/.test(x.g) && /^[\w-]{1,20}$/.test(x.de) && Number.isInteger(x.espera) && x.espera >= 0 && x.espera <= AVISOS.espera && Array.isArray(x.sobres) && x.sobres.length <= AVISOS.moviles
      && x.sobres.every((s) => s && sitio(s.u) && /^vapid t=[\w.-]{20,900}, k=[\w-]{80,100}$/.test(s.a) && esSobre(s.c, 5500));
  }

  async fetch(peticion) {
    const u = new URL(peticion.url), [, , , parte, foto] = u.pathname.split('/'), pase = await huella(peticion.headers.get('Authorization').slice(7));
    let cuerpo = null;
    if (peticion.method === 'POST' || (peticion.method === 'PUT' && parte === 'base')) { try { cuerpo = await peticion.json(); } catch { return json(400, { error: 'cuerpo' }); } }
    const bytes = peticion.method === 'PUT' && parte === 'foto' ? await peticion.arrayBuffer() : null;

    let meta = this.leerMeta();
    if (!meta) {
      if (parte || peticion.method !== 'POST' || !cuerpo.nueva) return json(200, { existe: false });
      meta = this.estrenar(pase);
    }
    if (meta.pase !== pase) return json(403, { error: 'pase' });
    if (meta.cerrada) return json(200, { existe: true, cerrada: true });
    await this.usada();

    if (parte === 'foto') return this.foto(peticion.method, foto, bytes);
    if (parte === 'base') return this.base(cuerpo);
    if (peticion.method === 'DELETE') {
      this.sql.exec('DELETE FROM sobres'); this.sql.exec('DELETE FROM fotos'); if (this.hayAvisos()) this.sql.exec('DELETE FROM avisos');
      this.cambiar({ cerrada: 1, base: null });
      return json(200, { existe: true, cerrada: true });
    }
    const pide = cuerpo || { desde: Number(u.searchParams.get('desde')), era: u.searchParams.get('era') };
    const nuevos = cuerpo ? cuerpo.ops : [];
    if (!Array.isArray(nuevos) || nuevos.length > 20 || !nuevos.every((x) => esSobre(x, TOPE.sobre))) return json(400, { error: 'sobres' });
    const avisos = (cuerpo && cuerpo.avisos) || [];
    if (!Array.isArray(avisos) || avisos.length > 4 || !avisos.every((x) => this.valeAviso(x))) return json(400, { error: 'avisos' });
    // Lo que le falta a este móvil, antes de apuntar lo suyo.
    const desde = pide.era === meta.era && pide.desde >= 0 && pide.desde <= meta.seq ? pide.desde : 0;
    const base = desde < meta.base_seq ? { seq: meta.base_seq, datos: meta.base } : null;
    const ops = this.sql.exec('SELECT seq, datos FROM sobres WHERE seq > ? ORDER BY seq LIMIT ?', base ? meta.base_seq : desde, TOPE.porVez + 1).toArray();
    const mas = ops.length > TOPE.porVez;
    if (mas) ops.pop();
    const hasta = mas ? ops[ops.length - 1].seq : meta.seq;
    let puestos = 0;
    if (nuevos.length && !mas) { // si aún le faltan cosas por leer, lo suyo espera a la vuelta siguiente: así no se salta nada
      if (meta.seq - meta.base_seq + nuevos.length > TOPE.sobres) return json(507, { error: 'lleno' });
      for (const x of nuevos) this.sql.exec('INSERT INTO sobres VALUES (?, ?)', meta.seq + ++puestos, x);
      this.cambiar({ seq: meta.seq + puestos });
    }
    if (avisos.length) await this.apuntarAvisos(avisos);
    // Los móviles que ya no reciben (quitaron la app o los avisos): se le dice a quien pregunte, para que los borre de la casa.
    const muertos = this.hayAvisos() ? this.sql.exec('SELECT u FROM muertos').toArray().map((m) => m.u) : [];
    if (muertos.length) this.sql.exec('DELETE FROM muertos');
    return json(200, { existe: true, muertos, era: meta.era, seq: mas ? hasta : meta.seq, base, ops: ops.map((o) => o.datos), mas, puestos, monton: meta.seq - meta.base_seq });
  }

  // Un resumen de todo hasta un punto, hecho por uno de los móviles: con él sobran los sobres de antes.
  base(c) {
    const m = this.meta;
    if (!c || !Number.isInteger(c.hasta) || c.era !== m.era || c.hasta <= m.base_seq || c.hasta > m.seq || !esSobre(c.datos, TOPE.base)) return json(409, { error: 'base' });
    this.sql.exec('DELETE FROM sobres WHERE seq <= ?', c.hasta);
    this.cambiar({ base: c.datos, base_seq: c.hasta });
    return json(200, { existe: true });
  }
  foto(metodo, id, bytes) {
    if (!id) return json(400, { error: 'foto' });
    if (metodo === 'GET') {
      const f = this.sql.exec('SELECT datos FROM fotos WHERE id = ?', id).toArray()[0];
      return f ? new Response(f.datos, { headers: { 'Content-Type': 'application/octet-stream' } }) : json(404, { error: 'foto' });
    }
    if (metodo === 'DELETE') { this.sql.exec('DELETE FROM fotos WHERE id = ?', id); return json(200, { existe: true }); }
    if (metodo !== 'PUT' || !bytes.byteLength || bytes.byteLength > TOPE.foto) return json(413, { error: 'foto' });
    if (this.sql.exec('SELECT count(*) AS n FROM fotos').one().n >= TOPE.fotos) return json(507, { error: 'lleno' });
    this.sql.exec('INSERT OR REPLACE INTO fotos VALUES (?, ?)', id, bytes);
    return json(200, { existe: true });
  }
}
