/* =====================================================================
   Neverapp · el lector de códigos
   La cámara y el lector (ZXing) trabajan dentro del móvil: la imagen no
   sale de aquí. Solo se pregunta fuera por el número del código.
   ===================================================================== */
'use strict';
const Escaner = (function () {
  const FORMATOS = ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'QRCode'];
  let lector = null, flujo = null, video = null, vuelta = 0, alLeer = null, audio = null;
  let previo = '', ultimo = { c: '', t: 0 };
  const lienzo = document.createElement('canvas');

  function cargar() {
    return lector || (lector = new Promise((bien, mal) => {
      const s = document.createElement('script');
      s.src = 'libs/zxing.js';
      s.onload = () => {
        const base = new URL('libs/', document.baseURI).href;
        Promise.resolve(ZXingWASM.prepareZXingModule({ overrides: { locateFile: p => base + p }, fireImmediately: true })).then(() => bien(ZXingWASM), mal);
      };
      s.onerror = () => mal(new Error('sin lector'));
      document.head.appendChild(s);
    }).catch(e => { lector = null; throw e; }));
  }
  async function leer(imagen) {
    const z = await cargar();
    const r = await z.readBarcodes(imagen, { formats: FORMATOS, tryHarder: true, maxNumberOfSymbols: 1 });
    const x = r.find(y => y.isValid !== false && y.text);
    if (!x) return null;
    return /QR/i.test(x.format) ? { qr: x.text } : { codigo: x.text.replace(/\D/g, '').padStart(x.text.length === 12 ? 13 : 0, '0'), fijo: x.text.length >= 12 };
  }
  // El pitido. El iPhone solo deja sonar si el sonido se prepara justo al tocar la pantalla.
  function prepararSonido() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { audio = null; } }
  function pitar(bien) {
    if (navigator.vibrate) navigator.vibrate(bien ? 30 : [20, 40, 20]);
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = bien ? 1180 : 420; o.type = 'sine';
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.14);
  }
  async function mirar(mia) {
    if (mia !== vuelta || !flujo) return;
    try {
      if (video.readyState >= 2 && video.videoWidth && !document.hidden) {
        // Solo la franja del centro, que es lo que se ve dentro del marco: más rápido y sin leer lo de al lado.
        const w = video.videoWidth, h = video.videoHeight, alto = Math.round(h * 0.62), k = Math.min(1, 1280 / w);
        lienzo.width = Math.round(w * k); lienzo.height = Math.round(alto * k);
        const cx = lienzo.getContext('2d', { willReadFrequently: true });
        cx.drawImage(video, 0, (h - alto) / 2, w, alto, 0, 0, lienzo.width, lienzo.height);
        const x = await leer(cx.getImageData(0, 0, lienzo.width, lienzo.height));
        if (mia !== vuelta) return;
        const c = x && (x.qr || x.codigo), t = Date.now();
        if (c && (x.qr || x.fijo || previo === c)) {
          if (ultimo.c !== c || t - ultimo.t > 2500) { alLeer(x); ultimo = { c, t }; } else ultimo.t = Math.max(ultimo.t, t - 1200);  // el mismo, sin apartarlo, cuenta una vez
        }
        if (c) previo = c;
      }
    } catch (e) { /* un fotograma que no se ha podido leer */ }
    setTimeout(() => mirar(mia), 110);
  }
  return {
    prepararSonido, pitar, cargar,
    get encendida() { return !!flujo; },
    async encender(elem, fn) {
      this.apagar();
      const mia = ++vuelta;
      video = elem; alLeer = fn; previo = ''; ultimo = { c: '', t: 0 };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sin-camara');
      const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (mia !== vuelta) { f.getTracks().forEach(t => t.stop()); return; }
      flujo = f; video.srcObject = f;
      f.getVideoTracks()[0].addEventListener('ended', () => { if (flujo === f) this.apagar(); });
      await video.play().catch(() => {});
      cargar().then(() => mirar(mia), () => {});
    },
    apagar() { vuelta++; if (flujo) { flujo.getTracks().forEach(t => t.stop()); flujo = null; } if (video) video.srcObject = null; },
    // La linterna, si el móvil deja
    linterna: { get hay() { const t = flujo && flujo.getVideoTracks()[0]; return !!(t && t.getCapabilities && t.getCapabilities().torch); },
      async poner(si) { const t = flujo && flujo.getVideoTracks()[0]; if (t) await t.applyConstraints({ advanced: [{ torch: si }] }).catch(() => {}); } },
    async deFoto(archivo) { return leer(archivo); }
  };
})();

/* ---------- Del número al producto: primero lo que la casa ya sabe; luego, Open Food Facts ---------- */
// Lo pesado en tienda (carne, queso al corte) lleva el precio dentro del código, que empieza por 2: solo vale el principio.
const claveCodigo = c => /^2\d{12}$/.test(c) ? c.slice(0, 7) + 'x' : c;
async function buscarCodigo(codigo) {
  const k = claveCodigo(codigo), sabido = LA.uno('codigos', k);
  if (sabido) return { nombre: sabido.nombre, categoria: sabido.categoria, unidad: sabido.unidad, sitio: sabido.sitio, sabido: true };
  if (k.endsWith('x')) return null;
  const control = new AbortController(), t = setTimeout(() => control.abort(), 6000);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(codigo)}.json?fields=product_name,product_name_es,generic_name_es,brands,categories_tags`, { signal: control.signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('red');
    const j = await r.json();
    return j.product ? deProducto(j.product) : null;
  } catch (e) { throw new Error('sin-red'); } finally { clearTimeout(t); }
}
