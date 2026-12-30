/* Neverapp sin internet: guarda la app entera en el móvil. Los datos no pasan por aquí (IndexedDB y el buzón). */
'use strict';
const CAJA = 'neverapp-1.5-416feb38ec';
const ARCHIVOS = ['./', 'app.js', 'avisos.js', 'datos.js', 'dibujos.js', 'escaner.js', 'estilo.css', 'gestos.js', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'icono.svg', 'letras/fredoka.woff2', 'letras/nunito.woff2', 'letras/sora.woff2', 'libs/qrcode.js', 'libs/zxing.js', 'libs/zxing_reader.wasm', 'manifest.webmanifest', 'palabras.js', 'privacidad.html'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const caja = await caches.open(CAJA);
  await caja.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })));  // siempre recién bajado, nunca de la caché del navegador
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const c of await caches.keys()) if (c.startsWith('neverapp-') && c !== CAJA) await caches.delete(c);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    const hay = await caja.match(e.request.mode === 'navigate' && !u.pathname.endsWith('/privacidad.html') ? './' : e.request, { ignoreSearch: true });
    return hay || fetch(e.request);
  })());
});

/* Los avisos de los demás móviles de casa. Llegan cifrados y se abren aquí, también con la app cerrada. */
function apuntar(clave, valor) {  // en el mismo sitio que LA.apuntar (datos.js)
  return new Promise(bien => {
    const p = indexedDB.open('neverapp', 1);
    p.onupgradeneeded = () => p.transaction.abort();  // aún no hay nevera en este móvil: no se crea desde aquí
    p.onerror = () => bien();
    p.onsuccess = () => { const t = p.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(valor, 'n:' + clave); t.oncomplete = t.onerror = () => { p.result.close(); bien(); }; };
  });
}
const ventanas = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {};
  try { d = e.data.json() || {}; } catch (x) { /* sin letra: se dice que hay novedades */ }
  await self.registration.showNotification(d.t || 'Neverapp', { body: d.b || 'Hay novedades en la lista de la compra.', icon: 'icono-192.png', tag: d.g || 'neverapp', renotify: true });
  for (const v of await ventanas()) v.postMessage({ aviso: 'novedad' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    await apuntar('ir', { a: 'compra', cuando: Date.now() });  // la app lo mira al abrirse: así acaba en la lista la abra como la abra el móvil
    const v = (await ventanas())[0];
    if (v) { await v.focus().catch(() => {}); v.postMessage({ aviso: 'ir' }); } else await self.clients.openWindow('./').catch(() => {});
  })());
});
