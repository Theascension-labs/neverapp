/* =====================================================================
   Neverapp · los avisos entre los móviles de una casa
   Cada móvil que quiere avisos deja en la casa (cifrado, como todo) a
   dónde se le mandan y sus llaves. Quien añade algo a la lista o termina
   la compra cifra un sobre para cada uno: el buzón y Apple o Google lo
   entregan sin poder leerlo. Es Web Push: RFC 8291 (cifrado) y 8292 (firma).
   ===================================================================== */
'use strict';
const Avisos = (function () {
  const P256 = { name: 'ECDH', namedCurve: 'P-256' }, FIRMA = { name: 'ECDSA', namedCurve: 'P-256' };
  const letras = s => new TextEncoder().encode(s);
  const junta = (...t) => { const r = new Uint8Array(t.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of t) { r.set(x, i); i += x.length; } return r; };
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), b64u = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const deB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  /* ---------- Mandar ---------- */
  async function derivar(clave, salt, info, n) {
    const k = await crypto.subtle.importKey('raw', clave, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, n * 8));
  }
  async function cifrar(x, texto) {
    const par = await crypto.subtle.generateKey(P256, true, ['deriveBits']), suya = deB64(x.p), sal = crypto.getRandomValues(new Uint8Array(16));
    const mia = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
    const comun = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', suya, P256, false, []) }, par.privateKey, 256));
    const base = await derivar(comun, deB64(x.a), junta(letras('WebPush: info\0'), suya, mia), 32);
    const aes = await crypto.subtle.importKey('raw', await derivar(base, sal, letras('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
    const iv = await derivar(base, sal, letras('Content-Encoding: nonce\0'), 12);
    return junta(sal, [0, 0, 16, 0, 65], mia, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, junta(letras(texto), [2]))));
  }
  // El pase: demuestra que el aviso lo manda alguien de la casa, con la llave que dejó quien lo recibe.
  async function pase(x) {
    const v = deB64(x.v), k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64u(v.slice(1, 33)), y: b64u(v.slice(33, 65)), d: x.d }, FIRMA, false, ['sign']);
    const t = [{ typ: 'JWT', alg: 'ES256' }, { aud: new URL(x.e).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: location.origin + location.pathname }].map(o => b64u(letras(JSON.stringify(o)))).join('.');
    return `vapid t=${t}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, letras(t)))}, k=${x.v}`;
  }
  const sobre = async (x, dice) => ({ u: x.e, a: await pase(x), c: b64(await cifrar(x, JSON.stringify(dice))) });

  /* ---------- Recibir ---------- */
  const puede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const permiso = () => puede() ? Notification.permission : 'no';
  const mio = () => LA.avisados().find(x => x.id === 'aviso-' + LA.movil) || null;
  const conTope = (p, ms, porque) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error(porque)), ms))]);
  const lista = () => conTope(navigator.serviceWorker.ready, 8000, 'la app aún se está guardando en el móvil. Prueba en un momento.');
  async function llaves() {
    let l = await LA.apuntado('llaves');
    if (!l) {
      const par = await crypto.subtle.generateKey(FIRMA, true, ['sign', 'verify']);
      l = { v: b64u(await crypto.subtle.exportKey('raw', par.publicKey)), d: (await crypto.subtle.exportKey('jwk', par.privateKey)).d };
      await LA.apuntar('llaves', l);
    }
    return l;
  }
  async function dejarDireccion(nueva) {  // «nueva»: la de antes ya no vale
    const reg = await lista(), l = await llaves();
    let s = await reg.pushManager.getSubscription();
    if (s && nueva) { await s.unsubscribe().catch(() => {}); s = null; }
    if (!s) s = await conTope(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64(l.v) }), 40000, 'el móvil no contesta. Prueba otra vez en un momento.');
    const j = s.toJSON(), datos = { quien: LA.yo().id, e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, v: l.v, d: l.d }, m = mio();
    if (!m) await LA.crear('casa', Object.assign({ id: 'aviso-' + LA.movil }, datos));
    else if (Object.keys(datos).some(k => m[k] !== datos[k])) await LA.cambiar('casa', m.id, datos);
  }
  // El permiso hay que pedirlo nada más tocar el botón: si no, el iPhone no lo enseña.
  async function activar() {
    if (await Notification.requestPermission() !== 'granted') return false;
    await dejarDireccion(!mio());
    return true;
  }
  // Al abrir la app: que siga apuntado, y con la dirección de ahora.
  async function repasar() { if (LA.casa && LA.yo() && permiso() === 'granted') await dejarDireccion(!mio()); }
  async function soltar() {
    if (!puede()) return;
    const reg = await navigator.serviceWorker.getRegistration(), s = reg && await reg.pushManager.getSubscription();
    if (s) await s.unsubscribe();
  }
  async function quitar() { const m = mio(); if (m) await LA.borrar('casa', m.id); await soltar(); }
  return { sobre, puede, permiso, mio, activar, repasar, quitar, soltar };
})();
