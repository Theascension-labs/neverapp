/* =====================================================================
   Neverapp · los datos
   Viven en este móvil (IndexedDB) y la app funciona sin red. Si la casa
   está compartida, cada cambio se manda cifrado al buzón y se recoge lo
   que han cambiado los demás.

   Cada ficha guarda, campo a campo, cuándo se cambió por última vez: al
   juntar lo de dos móviles gana lo más nuevo de cada campo, dé igual en
   qué orden llegue. Así dos personas pueden apuntar cosas sin cobertura
   y al volver cuadra todo.

     LA.lista('alimentos')            LA.uno('alimentos', id)
     await LA.crear(col, {…})         await LA.cambiar(col, id, {…})
     await LA.borrar(col, id)         LA.alCambiar(cambios => …)
   ===================================================================== */
'use strict';
const LA = (function () {
  const BUZON = 'https://neverapp-buzon.bycash-app.workers.dev';
  const COLS = ['equipo', 'alimentos', 'favoritos', 'compra', 'fotos', 'codigos', 'casa'];
  const RITMO = [[60e3, 5000], [300e3, 15000], [Infinity, 30000]], ESPERA = 12000, MONTON = 250;
  const fichas = Object.fromEntries(COLS.map(c => [c, new Map()]));
  const vistas = new Map();      // lo que se enseña de cada colección, hasta que cambie
  const urls = new Map();        // foto → dirección para pintarla
  const oyentes = [];
  let disp = '', yoId = null, casa = null, cola = [], porSubir = [], porBorrar = [], porAvisar = [];
  let ultimoSello = '', llaves = null, estadoRed = 'sola', enMarcha = null, otraVez = false, reloj = null, ultimoMovimiento = Date.now(), canal = null;
  const noEstan = new Map();     // fotos que el buzón aún no tiene: cuándo se miró

  /* ---------- La memoria del móvil ---------- */
  let db = null;
  const abrir = () => db || (db = new Promise((bien, mal) => {
    const p = indexedDB.open('neverapp', 1);
    p.onupgradeneeded = () => ['fichas', 'fotos', 'kv'].forEach(n => p.result.createObjectStore(n));
    p.onsuccess = () => { p.result.onversionchange = () => p.result.close(); bien(p.result); };
    p.onerror = () => mal(p.error);
  }));
  async function guardar(almacenes, fn) {
    const d = await abrir();
    return new Promise((bien, mal) => {
      const t = d.transaction(almacenes, 'readwrite');
      fn(n => t.objectStore(n));
      t.oncomplete = () => bien();
      t.onerror = t.onabort = () => mal(t.error || new Error('No queda sitio en el móvil'));
    });
  }
  async function leer(almacen, clave) {
    const d = await abrir();
    return new Promise((bien, mal) => {
      const s = d.transaction(almacen).objectStore(almacen);
      if (clave !== undefined) { const p = s.get(clave); p.onsuccess = () => bien(p.result); p.onerror = () => mal(p.error); return; }
      const sale = [], p = s.openCursor();
      p.onsuccess = () => { const c = p.result; if (!c) return bien(sale); sale.push([c.key, c.value]); c.continue(); };
      p.onerror = () => mal(p.error);
    });
  }
  const kv = (k, v) => guardar(['kv'], s => v == null ? s('kv').delete(k) : s('kv').put(v, k));

  /* ---------- Fichas y sellos ---------- */
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const ahora = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19); };
  const copia = x => x == null ? x : JSON.parse(JSON.stringify(x));
  // El sello es la hora y el móvil. Nunca va hacia atrás, aunque el reloj de otro móvil vaya adelantado.
  function sello() {
    const antes = ultimoSello ? parseInt(ultimoSello.slice(0, 9), 36) : 0;
    ultimoSello = Math.max(Date.now(), antes + 1).toString(36).padStart(9, '0') + '.' + disp;
    return ultimoSello;
  }
  const viva = f => !!f.n && f.n > (f.b || '');
  // Una operación: { c: colección, i: id, s: sello, p: quién, v: campos, n: es nueva, x: se borra }. Devuelve si ha cambiado algo.
  function aplicar(op) {
    const col = fichas[op.c];
    if (!col || !op.i || !op.s) return false;
    if (op.s > ultimoSello) ultimoSello = op.s;
    const f = col.get(op.i) || { v: {}, t: {}, n: '', b: '' };
    let cambia = false;
    if (op.x) { if (op.s > f.b) { cambia = viva(f); f.b = op.s; } }
    else {
      const antes = viva(f);
      if (op.n && op.s > f.n) f.n = op.s;
      for (const [k, v] of Object.entries(op.v || {})) if (op.s > (f.t[k] || '')) { if (JSON.stringify(f.v[k]) !== JSON.stringify(v)) cambia = true; f.v[k] = v; f.t[k] = op.s; }
      cambia = viva(f) && (cambia || !antes);
    }
    col.set(op.i, f);
    if (!viva(f) && f.b) { f.v = {}; f.t = {}; }   // borrada: solo queda la señal de que se borró
    vistas.delete(op.c);
    return cambia;
  }
  function juntarFicha(c, i, g) {  // una ficha entera, de un resumen
    let cambia = false;
    if (g.b) cambia = aplicar({ c, i, s: g.b, x: 1 }) || cambia;
    const f = fichas[c] && (fichas[c].get(i) || { v: {}, t: {}, n: '', b: '' });
    if (!f) return cambia;
    const antes = viva(f);
    if (g.n && g.n > f.n) f.n = g.n;
    if (viva(f)) for (const [k, v] of Object.entries(g.v || {})) if ((g.t[k] || '') > (f.t[k] || '')) { if (JSON.stringify(f.v[k]) !== JSON.stringify(v)) cambia = true; f.v[k] = v; f.t[k] = g.t[k]; }
    if (g.n > ultimoSello) ultimoSello = g.n;
    fichas[c].set(i, f); vistas.delete(c);
    return cambia || viva(f) !== antes;
  }
  const clave = (c, i) => c + '/' + i;
  function verCol(c) {
    if (!vistas.has(c)) vistas.set(c, [...(fichas[c] || new Map())].filter(([, f]) => viva(f)).map(([id, f]) => Object.assign({}, f.v, { id })));
    return vistas.get(c);
  }
  function avisar(cambios) { if (cambios.length) oyentes.forEach(fn => { try { fn(cambios); } catch (e) { console.error(e); } }); }

  async function escribir(op) {
    const f = fichas[op.c].get(op.i);
    if (!op.n && !(f && viva(f))) throw new Error('eso ya no está: quizá lo ha quitado otra persona.');
    const era = op.x ? copia(LA.uno(op.c, op.i)) : null;
    op.s = sello(); op.p = yoId || '';
    aplicar(op);
    const ficha = fichas[op.c].get(op.i);
    if (casa) cola.push(op);
    if (op.x && op.c === 'fotos') soltarFotos(era);
    avisar([{ col: op.c, accion: op.x ? 'borrar' : op.n ? 'crear' : 'cambiar', id: op.i, por: op.p, item: LA.uno(op.c, op.i), propio: true }]);
    await guardar(['fichas', 'kv'], s => { s('fichas').put(ficha, clave(op.c, op.i)); if (casa) s('kv').put(cola, 'cola'); });
    if (canal) canal.postMessage([op]);
    ultimoMovimiento = Date.now();
    pronto(250);
    return LA.uno(op.c, op.i);
  }

  /* ---------- Fotos: aparte, porque pesan ---------- */
  function soltarFotos(rep) {
    for (const im of (rep && rep.imagenes) || []) {
      if (!im.f) continue;
      if (urls.has(im.f)) { URL.revokeObjectURL(urls.get(im.f)); urls.delete(im.f); }
      guardar(['fotos'], s => s('fotos').delete(im.f)).catch(() => {});
      if (casa) { porSubir = porSubir.filter(x => x !== im.f); porBorrar.push(im.f); kv('porBorrar', porBorrar); kv('porSubir', porSubir); }
    }
  }
  async function ponerFoto(id, bytes) {
    await guardar(['fotos'], s => s('fotos').put(bytes, id));
    urls.set(id, URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })));
  }

  /* ---------- El candado: de la llave de la casa salen su dirección, su pase y su cifrado ---------- */
  const b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
  const deB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
  const b64u = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function abrirLlaves(s) {
    const raiz = await crypto.subtle.importKey('raw', deB64(s), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const de = n => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(16), info: new TextEncoder().encode('neverapp ' + n) });
    const bits = async (n, l) => b64u(new Uint8Array(await crypto.subtle.deriveBits(de(n), raiz, l)));
    return { dir: await bits('casa', 192), pase: await bits('pase', 256), aes: await crypto.subtle.deriveKey(de('cifrado'), raiz, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
  }
  async function cerrar(bytes) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llaves.aes, bytes)), t = new Uint8Array(12 + c.length);
    t.set(iv); t.set(c, 12);
    return t;
  }
  const abrirSobre = async t => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.subarray(0, 12) }, llaves.aes, t.subarray(12)));
  const cerrarJson = async x => b64(await cerrar(new TextEncoder().encode(JSON.stringify(x))));
  const abrirJson = async t => JSON.parse(new TextDecoder().decode(await abrirSobre(deB64(t))));

  /* ---------- El buzón ---------- */
  async function pedir(ruta, opc = {}) {
    const control = new AbortController(), t = setTimeout(() => control.abort(), ESPERA);
    try { return await fetch(BUZON + '/v1/' + llaves.dir + ruta, Object.assign({ cache: 'no-store', signal: control.signal }, opc, { headers: Object.assign({ Authorization: 'Bearer ' + llaves.pase }, opc.headers) })); }
    finally { clearTimeout(t); }
  }
  async function pedirJson(ruta, metodo, cuerpo) {
    const r = await pedir(ruta, cuerpo ? { method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) } : {});
    if (!r.ok) throw new Error('buzón ' + r.status);
    return r.json();
  }
  const guardarCasa = () => kv('casa', casa);
  function ponerRed(x) { if (x !== estadoRed) { estadoRed = x; avisar([{ red: x, propio: true, col: '' }]); } }
  // Toda la casa, en operaciones: para estrenar el buzón o para juntar dos neveras.
  function todoEnOps() {
    const ops = [];
    for (const c of COLS) for (const [i, f] of fichas[c]) {
      if (!viva(f)) { if (f.b) ops.push({ c, i, s: f.b, x: 1 }); continue; }
      ops.push({ c, i, s: f.n, n: 1, v: {} });
      const porSello = new Map();  // cada campo viaja con su sello de verdad
      for (const [k, s] of Object.entries(f.t)) { if (!porSello.has(s)) porSello.set(s, {}); porSello.get(s)[k] = f.v[k]; }
      for (const [s, v] of porSello) ops.push({ c, i, s, v });
    }
    return ops;
  }
  const todasLasFotos = () => verCol('fotos').flatMap(f => (f.imagenes || []).map(x => x.f).filter(Boolean));

  async function vuelta() {
    for (let n = 0; n < 60 && casa; n++) {
      const esta = casa, lote = cola.slice(0, 300), avisos = porAvisar.slice(), sobres = avisos.length ? await enSobres(avisos) : [];
      const r = lote.length || esta.nueva || sobres.length
        ? await pedirJson('', 'POST', { nueva: !!esta.nueva, desde: esta.seq, era: esta.era, ops: lote.length ? [await cerrarJson(lote)] : [], avisos: sobres })
        : await pedirJson(`?desde=${esta.seq}&era=${esta.era}`);
      if (casa !== esta) return;
      if (r.cerrada) { await salir(); avisar([{ cerrada: true, propio: true, col: '' }]); return; }
      if (!r.existe) {  // caducó por no usarse: este móvil la vuelve a poner entera
        if (esta.invitado) throw new Error('la invitación ya no vale');
        Object.assign(casa, { nueva: true, seq: 0, era: '' }); cola = todoEnOps(); porSubir = todasLasFotos();
        await guardarCasa();
        continue;
      }
      const cambios = [], tocadas = new Set();
      if (r.base) for (const [c, i, f] of await abrirJson(r.base.datos)) if (juntarFicha(c, i, f)) { tocadas.add(clave(c, i)); cambios.push({ col: c, accion: 'cambiar', id: i, por: '', deResumen: true }); } else tocadas.add(clave(c, i));
      for (const sobre of r.ops) for (const op of await abrirJson(sobre)) {
        const antes = op.x && op.c === 'fotos' ? LA.uno(op.c, op.i) : null;
        if (aplicar(op)) cambios.push({ col: op.c, accion: op.x ? 'borrar' : op.n ? 'crear' : 'cambiar', id: op.i, por: op.p });
        if (antes) soltarFotosAjenas(antes);
        tocadas.add(clave(op.c, op.i));
      }
      if (r.puestos) cola.splice(0, lote.length);
      if (avisos.length) { porAvisar = porAvisar.filter(x => !avisos.includes(x)); await kv('porAvisar', porAvisar); }
      Object.assign(casa, { seq: r.seq, era: r.era, nueva: false, invitado: false });
      await guardar(['fichas', 'kv'], s => {
        for (const k of tocadas) { const [c, i] = [k.slice(0, k.indexOf('/')), k.slice(k.indexOf('/') + 1)]; if (fichas[c] && fichas[c].has(i)) s('fichas').put(fichas[c].get(i), k); }
        s('kv').put(cola, 'cola'); s('kv').put(casa, 'casa');
      });
      if (cambios.length) { ultimoMovimiento = Date.now(); avisar(cambios.map(c => Object.assign(c, { item: LA.uno(c.col, c.id), propio: false }))); }
      for (const u of r.muertos || []) for (const x of losAvisados()) if (x.e === u) await LA.borrar('casa', x.id);
      if (r.mas || cola.length) continue;
      if (r.monton > MONTON) await pedirJson('/base', 'PUT', { hasta: r.seq, era: r.era, datos: await cerrarJson(COLS.flatMap(c => [...fichas[c]].map(([i, f]) => [c, i, f]))) }).catch(() => {});
      return;
    }
  }
  function soltarFotosAjenas(rep) { for (const im of rep.imagenes || []) if (im.f) { if (urls.has(im.f)) { URL.revokeObjectURL(urls.get(im.f)); urls.delete(im.f); } guardar(['fotos'], s => s('fotos').delete(im.f)).catch(() => {}); } }
  async function pasarFotos() {
    const siguen = new Set(todasLasFotos());
    while (casa && porSubir.length) {
      const id = porSubir[0], bytes = siguen.has(id) ? await leer('fotos', id) : null;
      if (bytes) {
        const r = await pedir('/foto/' + id, { method: 'PUT', body: await cerrar(new Uint8Array(bytes)) });
        if (!r.ok && r.status !== 413 && r.status !== 507) throw new Error('foto ' + r.status);
      }
      porSubir = porSubir.filter(x => x !== id); await kv('porSubir', porSubir);
    }
    while (casa && porBorrar.length) { await pedir('/foto/' + porBorrar[0], { method: 'DELETE' }); porBorrar.shift(); await kv('porBorrar', porBorrar); }
    for (const id of siguen) {
      if (!casa || urls.has(id) || Date.now() - (noEstan.get(id) || 0) < 60000) continue;
      const r = await pedir('/foto/' + id);
      if (!r.ok) { noEstan.set(id, Date.now()); continue; }
      await ponerFoto(id, (await abrirSobre(new Uint8Array(await r.arrayBuffer()))).buffer);
      avisar([{ col: 'fotos', accion: 'imagen', id, propio: true }]);
    }
  }
  function sincronizar() {
    if (!casa) return Promise.resolve();
    if (enMarcha) { otraVez = true; return enMarcha; }
    enMarcha = (async () => {
      try { do { otraVez = false; await vuelta(); } while (otraVez && casa); if (casa) { ponerRed('al-dia'); await pasarFotos(); } }
      catch (e) { if (casa) ponerRed('sin-red'); LA.fallo = String(e && e.message || e); }
      finally { enMarcha = null; }
    })();
    return enMarcha.then(() => programar());
  }
  function pronto(ms) { if (!casa) return; clearTimeout(reloj); reloj = setTimeout(sincronizar, ms); }
  // Con la app delante mira cada 5 segundos; si nadie toca nada en un minuto, cada 15, y a los cinco, cada 30. Escondida, nunca. Los avisos la despiertan antes.
  function programar() { clearTimeout(reloj); if (casa && !document.hidden) reloj = setTimeout(sincronizar, cola.length && estadoRed === 'al-dia' ? 200 : RITMO.find(([hasta]) => Date.now() - ultimoMovimiento < hasta)[1]); }

  /* ---------- Los avisos: quién los recibe va en la casa («aviso-…»), cifrado como lo demás ---------- */
  const losAvisados = () => verCol('casa').filter(x => /^aviso-/.test(x.id));
  async function enSobres(avisos) {
    const a = losAvisados().filter(x => x.id !== 'aviso-' + disp && x.quien !== yoId && verCol('equipo').some(p => p.id === x.quien)), sale = [];
    for (const { g, espera, dice, cuando } of avisos) {
      if (Date.now() - cuando > 12 * 36e5) continue;  // sin cobertura desde ayer: ya no es noticia
      const sobres = [];
      if (dice) for (const x of a.slice(0, 12)) try { sobres.push(await Avisos.sobre(x, dice)); } catch (e) { /* unas llaves que no valen: los demás sí lo reciben */ }
      if (sobres.length || !dice) sale.push({ g, de: disp, espera, sobres });
    }
    return sale;
  }
  // Al salir de una casa no se guarda a quién avisaba.
  async function olvidarAvisados() {
    const ids = [...fichas.casa.keys()].filter(i => /^aviso-/.test(i));
    ids.forEach(i => fichas.casa.delete(i)); vistas.delete('casa'); porAvisar = [];
    await guardar(['fichas', 'kv'], s => { ids.forEach(i => s('fichas').delete(clave('casa', i))); s('kv').delete('porAvisar'); });
  }

  async function salir() {
    casa = null; llaves = null; cola = []; porSubir = []; porBorrar = []; clearTimeout(reloj);
    await guardar(['kv'], s => ['casa', 'cola', 'porSubir', 'porBorrar'].forEach(k => s('kv').delete(k)));
    await olvidarAvisados();
    ponerRed('sola');
  }
  async function vaciar() {
    for (const c of COLS) fichas[c].clear();
    vistas.clear(); urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
    await guardar(['fichas', 'fotos'], s => { s('fichas').clear(); s('fotos').clear(); });
  }

  /* ---------- Arranque ---------- */
  async function arrancar() {
    const guardado = Object.fromEntries(await leer('kv'));
    disp = guardado.disp || Math.random().toString(36).slice(2, 7);
    if (!guardado.disp) await kv('disp', disp);
    yoId = guardado.yo || null; cola = guardado.cola || []; porSubir = guardado.porSubir || []; porBorrar = guardado.porBorrar || []; porAvisar = guardado.porAvisar || [];
    for (const [k, f] of await leer('fichas')) {
      const n = k.indexOf('/'), c = k.slice(0, n);
      if (!fichas[c]) continue;
      fichas[c].set(k.slice(n + 1), f);
      for (const s of [f.n, f.b, ...Object.values(f.t)]) if (s > ultimoSello) ultimoSello = s;
    }
    for (const [id, bytes] of await leer('fotos')) urls.set(id, URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })));
    if (guardado.casa) { casa = guardado.casa; llaves = await abrirLlaves(casa.s); estadoRed = 'mirando'; sincronizar(); }
    try { // otra pestaña abierta en el mismo navegador
      canal = new BroadcastChannel('neverapp');
      canal.onmessage = e => { const cs = e.data.filter(aplicar); avisar(cs.map(op => ({ col: op.c, accion: 'cambiar', id: op.i, por: op.p, item: LA.uno(op.c, op.i), propio: true }))); };
    } catch (e) { /* navegador antiguo */ }
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(reloj); else { ultimoMovimiento = Date.now(); sincronizar(); } });
    window.addEventListener('online', () => sincronizar());
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  const LA = {
    fallo: '',
    get casa() { return casa ? { llave: casa.s } : null; },
    get red() { return estadoRed; },              // 'sola' (sin compartir), 'mirando', 'al-dia' o 'sin-red'
    get pendientes() { return cola.length; },
    lista(col) { return verCol(col).map(x => Object.assign({}, x)); },
    uno(col, id) { const x = verCol(col).find(y => y.id === id); return x ? copia(x) : null; },
    crear(col, datos) {
      const { id, ...v } = Object.assign({ creado: ahora() }, yoId ? { autor: yoId } : {}, copia(datos || {}));
      return escribir({ c: col, i: id || nuevoId(), n: 1, v });
    },
    cambiar(col, id, cambios) { return escribir({ c: col, i: id, v: Object.assign(copia(cambios || {}), { actualizado: ahora(), por: yoId || '' }) }); },
    borrar(col, id) { return escribir({ c: col, i: id, x: 1 }); },
    alCambiar(fn) { oyentes.push(fn); },
    sincronizar,

    equipo() { return LA.lista('equipo'); },
    yo() { return yoId ? LA.uno('equipo', yoId) : null; },
    async entrar(id) { yoId = id || null; await kv('yo', yoId); return LA.yo(); },

    /* Fotos: se guardan aparte y se pintan con LA.foto(id) */
    foto: id => urls.get(id) || '',
    async guardarFoto(bytes) {
      const id = nuevoId();
      await ponerFoto(id, bytes);
      if (casa) { porSubir.push(id); await kv('porSubir', porSubir); }
      return id;
    },

    /* Avisos a los demás móviles de casa. «g» es de qué va: uno nuevo sustituye al que aún no haya salido; sin «dice», lo anula. */
    get movil() { return disp; },
    avisados: () => losAvisados().map(x => copia(x)),
    async mandarAviso(g, dice, espera) {
      if (!casa) return;
      porAvisar = porAvisar.filter(x => x.g !== g).concat({ g, dice: dice || null, espera: Math.max(0, Math.min(60, Math.round(espera || 0))), cuando: Date.now() });
      await kv('porAvisar', porAvisar); pronto(250);
    },

    /* Notas de este móvil, que no viajan a los demás */
    apuntar: (k, v) => kv('n:' + k, v),
    apuntado: k => leer('kv', 'n:' + k),

    /* Compartir la casa */
    async invitar() {  // devuelve la llave de la casa; la primera vez, la estrena
      if (!casa) {
        const s = b64u(crypto.getRandomValues(new Uint8Array(16)));
        llaves = await abrirLlaves(s);
        cola = todoEnOps(); porSubir = todasLasFotos();
        casa = { s, seq: 0, era: '', nueva: true };
        await guardar(['kv'], k => { k('kv').put(casa, 'casa'); k('kv').put(cola, 'cola'); k('kv').put(porSubir, 'porSubir'); });
        estadoRed = 'mirando';
      }
      await sincronizar();
      if (estadoRed !== 'al-dia') throw new Error('hace falta internet para compartir la nevera.');
      return casa.s;
    },
    async unirse(s, juntar) {
      const antes = { casa, llaves };
      llaves = await abrirLlaves(s);
      const mira = await pedirJson('?desde=0&era=').catch(() => { throw new Error('no hay internet. Prueba otra vez.'); }).catch(e => { llaves = antes.llaves; throw e; });
      if (!mira.existe || mira.cerrada) { llaves = antes.llaves; throw new Error('esa invitación ya no vale. Pide otra.'); }
      const yo = LA.yo();
      if (casa) { casa = null; clearTimeout(reloj); if (enMarcha) await enMarcha; }
      if (!juntar) await vaciar();
      await olvidarAvisados();
      cola = juntar ? todoEnOps() : []; porSubir = juntar ? todasLasFotos() : []; porBorrar = [];
      casa = { s, seq: 0, era: '', invitado: true }; estadoRed = 'mirando';
      await guardar(['kv'], k => { k('kv').put(casa, 'casa'); k('kv').put(cola, 'cola'); k('kv').put(porSubir, 'porSubir'); k('kv').delete('porBorrar'); });
      if (!juntar && yo) await LA.crear('equipo', yo);
      await sincronizar();
      if (estadoRed !== 'al-dia') throw new Error('no se ha podido traer la nevera. Se volverá a probar sola.');
    },
    salir,
    async cerrarCasa() { const r = await pedir('', { method: 'DELETE' }); if (!r.ok) throw new Error('no hay internet. Prueba otra vez.'); await salir(); },

    /* Copias: un archivo con todo, también las fotos */
    async copia() {
      const fotos = {};
      for (const [id, bytes] of await leer('fotos')) fotos[id] = b64(new Uint8Array(bytes));
      return JSON.stringify({ neverapp: 1, fecha: ahora(), yo: yoId, colecciones: Object.fromEntries(COLS.map(c => [c, LA.lista(c).filter(x => !(c === 'casa' && /^aviso-/.test(x.id)))])), fotos });
    },
    // Sirve la copia de Neverapp y también los datos de la «Nevera al día» de antes.
    async recuperar(texto) {
      let d = null;
      try { d = JSON.parse(texto); } catch (e) { /* no es una copia */ }
      if (!d || !d.colecciones || !Array.isArray(d.colecciones.alimentos)) throw new Error('ese archivo no es una copia de Neverapp.');
      if (casa) throw new Error('primero sal de la casa compartida.');
      await vaciar();
      const ops = [];
      const bytes = {};
      for (const [id, t] of Object.entries(d.fotos || {})) bytes[id] = deB64(t).buffer;
      for (const c of COLS) for (const x of d.colecciones[c] || []) {
        const { id, ...v } = x;
        if (c === 'fotos') {
          const ims = v.imagenes || (v.foto ? [{ foto: v.foto }] : []);
          v.imagenes = ims.map((im, n) => {
            if (im.f) return { f: im.f };
            if (!/^data:image/.test(im.foto || '')) return null;
            const f = id + '-' + n; bytes[f] = deB64(im.foto.split(',')[1]).buffer;
            return { f };
          }).filter(Boolean);
          v.sitio = v.sitio === 'despensa' ? 'despensa' : 'nevera';
          delete v.foto; delete v.zoom; delete v.pos;
        }
        ops.push({ c, i: id, s: sello(), n: 1, v });
      }
      ops.forEach(aplicar);
      for (const [id, b] of Object.entries(bytes)) await ponerFoto(id, b);
      await guardar(['fichas'], s => COLS.forEach(c => fichas[c].forEach((f, i) => s('fichas').put(f, clave(c, i)))));
      const gente = LA.lista('equipo');
      await LA.entrar(d.yo && gente.some(p => p.id === d.yo) ? d.yo : (gente[0] || {}).id);
      avisar([{ col: 'alimentos', accion: 'todo', propio: true }]);
    },
    async borrarTodo() { if (casa) await salir(); await vaciar(); await LA.entrar(null); }
  };
  LA.listo = arrancar();
  return LA;
})();
