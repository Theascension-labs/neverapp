/* =====================================================================
   Neverapp · las pantallas (las de la «Nevera al día»)
   La cocina con la nevera y sus imanes, la compra, los favoritos y las
   fotos. Se apunta escaneando códigos, de viva voz o con una foto. Los
   datos, con LA (datos.js); los gestos, en gestos.js; la cámara, en
   escaner.js; entender las palabras, en palabras.js.
   ===================================================================== */
'use strict';
const VERSION = '1.5';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Iconos de la interfaz (SVG de trazo fino) ---------- */
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  camara: svg('<path d="M4 8.6A2.6 2.6 0 0 1 6.6 6h1.5l1.5-2.2h4.8L15.9 6h1.5A2.6 2.6 0 0 1 20 8.6v7.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 16.4z"/><circle cx="12" cy="12.4" r="3.4"/>'),
  nevera: svg('<rect x="6" y="2.8" width="12" height="18.4" rx="2.8"/><path d="M6 9.8h12M9.2 5.8v1.6M9.2 12.8v2.8"/>'),
  cesta: svg('<path d="M3.8 9.4h16.4l-1.7 9a2 2 0 0 1-2 1.6H7.5a2 2 0 0 1-2-1.6z"/><path d="M8.6 9.4 11 4.2M15.4 9.4 13 4.2M9.5 13.2v3.2M14.5 13.2v3.2"/>'),
  estrella: svg('<path d="M12 3.9l2.5 5 5.5.8-4 3.9.95 5.5L12 16.5l-4.95 2.6.95-5.5-4-3.9 5.5-.8z"/>'),
  foto: svg('<rect x="3.5" y="5" width="17" height="14" rx="2.6"/><circle cx="9" cy="10" r="1.6"/><path d="m20.5 15.6-4.4-4.4L7.4 19"/>'),
  lista: svg('<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><circle cx="5" cy="6.5" r="1.1"/><circle cx="5" cy="12" r="1.1"/><circle cx="5" cy="17.5" r="1.1"/>'),
  abajo: svg('<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>'),
  check: svg('<path d="m5 12.6 4.3 4.2L19 7.2"/>'),
  mas: svg('<path d="M12 5.5v13M5.5 12h13"/>'),
  menos: svg('<path d="M5.5 12h13"/>'),
  x: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  copiar: svg('<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H6.2A2.2 2.2 0 0 0 4 6.2v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>'),
  papelera: svg('<path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 12.4a1.6 1.6 0 0 0 1.6 1.4h5.4a1.6 1.6 0 0 0 1.6-1.4L17.2 7"/>'),
  lapiz: svg('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="m14.5 7.5 3 3"/>'),
  micro: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7v3"/>'),
  codigo: svg('<path d="M4 8V6.4A2.4 2.4 0 0 1 6.4 4H8M16 4h1.6A2.4 2.4 0 0 1 20 6.4V8M20 16v1.6a2.4 2.4 0 0 1-2.4 2.4H16M8 20H6.4A2.4 2.4 0 0 1 4 17.6V16M8.2 8.6v6.8M11.4 8.6v6.8M13.6 8.6v6.8M16.2 8.6v6.8"/>'),
  linterna: svg('<path d="M8 3.5h8v3.2l-1.8 3V19a1.5 1.5 0 0 1-1.5 1.5h-1.4A1.5 1.5 0 0 1 9.8 19V9.7L8 6.7zM8 6.7h8M12 12.6v2"/>'),
  compartir: svg('<path d="M12 14.5V3.8M8.2 7.4 12 3.6l3.8 3.8M8 10.5H6.6A1.6 1.6 0 0 0 5 12.1v6.3A1.6 1.6 0 0 0 6.6 20h10.8a1.6 1.6 0 0 0 1.6-1.6v-6.3a1.6 1.6 0 0 0-1.6-1.6H16"/>'),
  alInicio: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),
  campana: svg('<path d="M6.4 16.6v-5.4a5.6 5.6 0 0 1 11.2 0v5.4l1.6 1.9H4.8z"/><path d="M10 21a2.2 2.2 0 0 0 4 0M12 5.6V3.8"/>'),
  casa: svg('<path d="M4 10.6 12 4l8 6.6V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.6 20.5v-5.8h4.8v5.8"/>')
};
const LOGO = '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="5" y="2" width="18" height="24" rx="4.4" fill="#0AA5B8"/><path d="M5 10.7h18v1.3H5z" fill="#F6F1E8"/><rect x="8.2" y="5.4" width="1.8" height="3" rx=".9" fill="#fff"/><rect x="8.2" y="14.4" width="1.8" height="5.4" rx=".9" fill="#fff"/></svg>';
const COLORES_PERSONA = ['#1F7FA6', '#1E7A57', '#B4572F', '#5D6B8A', '#8A5A86', '#7A6A1E'];
const ES_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const INSTALADA = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const recuerda = (k, v) => { try { if (v === undefined) return localStorage.getItem('neverapp:' + k); if (v === null) localStorage.removeItem('neverapp:' + k); else localStorage.setItem('neverapp:' + k, v); } catch (e) { /* sin memoria */ } return null; };
const ordenCat = (a, b) => CATS.indexOf(catDe(a.categoria, a.nombre)) - CATS.indexOf(catDe(b.categoria, b.nombre)) || a.nombre.localeCompare(b.nombre, 'es');

/* ---------- Cómo se reparten los alimentos en las baldas dibujadas ---------- */
const ZONAS = {
  nevera: [
    { id: 'lacteos', nombre: 'Lácteos y huevos', cats: ['Lácteos y huevos'] },
    { id: 'carne', nombre: 'Carne, pescado y tápers', cats: ['Carne y embutido', 'Pescado', 'Tápers y sobras', 'Pan y bollería', 'Congelados', 'Otros'], resto: true },
    { id: 'cajon', nombre: 'Frutas y verduras', cats: ['Frutas', 'Verduras'], forma: 'cajon' },
    { id: 'puerta', nombre: 'Puerta: bebidas y salsas', cats: ['Bebidas', 'Salsas y especias', 'Conservas y botes', 'Desayuno y dulces', 'Pasta, arroz y legumbres'], forma: 'puerta' }
  ],
  despensa: [
    { id: 'secos', nombre: 'Pasta, arroz y legumbres', cats: ['Pasta, arroz y legumbres'] },
    { id: 'botes', nombre: 'Botes y especias', cats: ['Conservas y botes', 'Salsas y especias'] },
    { id: 'desayuno', nombre: 'Desayuno y dulces', cats: ['Desayuno y dulces', 'Pan y bollería', 'Bebidas'] },
    { id: 'cesta', nombre: 'Frutas y verduras', cats: ['Frutas', 'Verduras'], forma: 'cesta' },
    { id: 'resto', nombre: 'Más cosas', cats: null, resto: true, ocultarVacia: true }
  ]
};

/* ---------- Fechas: todo en hora local, como el motor ---------- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const localISO = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19);
const ahoraLocal = () => localISO(new Date());
function diasDesde(iso) { const a = new Date(iso); a.setHours(0, 0, 0, 0); const b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); }
const hora = iso => iso.slice(11, 16);
function deCuando(iso) {  // «de hoy», «de ayer», «de hace 3 días», «del 2 dic»
  if (!iso) return '';
  const n = diasDesde(iso), d = new Date(iso);
  return n <= 0 ? 'de hoy' : n === 1 ? 'de ayer' : n < 7 ? `de hace ${n} días` : `del ${d.getDate()} ${MESES_C[d.getMonth()]}`;
}
function cuando(iso) {  // «hoy a las 20:15», «ayer a las 9:40», «hace 3 días», «el 2 de diciembre»
  if (!iso) return '';
  const n = diasDesde(iso), d = new Date(iso);
  return n <= 0 ? `hoy a las ${hora(iso)}` : n === 1 ? `ayer a las ${hora(iso)}` : n < 7 ? `hace ${n} días` : `el ${d.getDate()} de ${MESES[d.getMonth()]}`;
}
function etiquetaDia(iso) {
  const n = diasDesde(iso), d = new Date(iso);
  return n <= 0 ? `Hoy, ${hora(iso)}` : n === 1 ? `Ayer, ${hora(iso)}` : n < 7 ? `Hace ${n} días` : `${d.getDate()} ${MESES_C[d.getMonth()]}`;
}
function fechaLarga(iso) {
  const d = new Date(iso), t = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1) + ', ' + hora(iso);
}

/* ---------- Números ---------- */
function cant(n) {  // 0,5 → ½ ; 1,5 → 1½
  n = Number(n) || 0;
  const e = Math.floor(n), r = Math.round((n - e) * 2) / 2;
  if (r === 0.5) return (e ? e : '') + '½';
  return String(Math.round(n * 10) / 10).replace('.', ',');
}
function cantUd(n, u) {
  if (!u || u === 'uds') return cant(n);
  return `${cant(n)} ${Number(n) <= 1 ? (SINGULAR[u] || u) : u}`;
}
function listaNatural(xs) { xs = xs.filter(Boolean); return xs.length < 2 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }

/* ---------- Lecturas rápidas de los datos ---------- */
const sitioTxt = s => s === 'despensa' ? 'Despensa' : 'Nevera';
const laSitio = s => s === 'despensa' ? 'la despensa' : 'la nevera';
// Cada «repaso» es una vez que se hicieron fotos
const repasosDe = sitio => LA.lista('fotos').filter(f => (f.sitio === 'despensa' ? 'despensa' : 'nevera') === sitio && (f.imagenes || []).length).sort((a, b) => b.fecha.localeCompare(a.fecha));
const ultimoEscaneo = sitio => repasosDe(sitio)[0] || null;
const repasoDe = id => repasosDe('nevera').concat(repasosDe('despensa')).find(g => g.id === id) || null;
const tengoDe = nombre => LA.lista('alimentos').filter(a => coincide(a.nombre, nombre)).reduce((s, a) => s + (Number(a.cantidad) || 0), 0);
const favDe = nombre => LA.lista('favoritos').find(f => coincide(f.alimento, nombre)) || null;
const pendienteDe = nombre => LA.lista('compra').find(c => !c.comprado && coincide(c.alimento, nombre)) || null;
const persona = id => LA.uno('equipo', id);
const nombreDe = id => (persona(id) || {}).nombre || 'Alguien';
function colorDe(id) {
  const i = LA.lista('equipo').findIndex(p => p.id === id);
  return COLORES_PERSONA[(i < 0 ? 0 : i) % COLORES_PERSONA.length];
}
const iniciales = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const avatar = (p, cls = 'av') => p ? `<span class="${cls}" style="--c:${colorDe(p.id)}">${esc(iniciales(p.nombre))}</span>` : '';
const fondoFoto = f => { const u = f && (f.url || LA.foto(f.f)); return u ? `background-image:url('${u}')` : ''; };
function detalleFav(tengo, minimo) {
  return tengo <= 0 ? 'No queda ninguno' : `Te ${tengo === 1 ? 'queda' : 'quedan'} ${cant(tengo)} de ${cant(minimo)}`;
}

/* =====================================================================
   Estado de la pantalla
   ===================================================================== */
const PANTALLAS = ['inicio', 'foto', 'compra', 'favoritos', 'fotos', 'casa'];
const VISTAS = ['nevera', 'despensa', 'lista'];
let actual = 'inicio';
let vista = VISTAS.includes(recuerda('vista')) ? recuerda('vista') : 'nevera';
let F = null;        // las fotos que se están haciendo
let H = null;        // lo que se está editando en la hoja
let B = [];          // lo escaneado o dictado, a falta de guardarlo en su sitio
let gastando = false; // la cámara descuenta lo que se acaba en vez de meterlo
let invitacion = '';
let pintarLuego = false;
const POR_FILA = 4;              // alimentos por fila en cada balda
const abiertas = new Set();      // baldas desplegadas («nevera:lacteos»)
const catsAbiertas = new Set();  // categorías desplegadas en «Ver en lista»
function cambiarVista(v) { vista = VISTAS.includes(v) ? v : 'nevera'; recuerda('vista', vista); }

/* ---------- Avisos breves ---------- */
let relojAviso = null;
function aviso(texto, quien) {
  const el = $('#aviso');
  el.innerHTML = (quien ? avatar(quien) : '') + `<span>${esc(texto)}</span>`;
  el.classList.remove('con-boton');
  el.classList.add('ver');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => el.classList.remove('ver'), 3800);
}

/* ---------- Hoja que sube desde abajo ---------- */
function abrirHoja(html) {
  const h = $('#hoja');
  $('#hojaCuerpo').innerHTML = html;
  h.hidden = false; h.classList.remove('fija');
  Escaner.apagar();
  $('.hoja-panel', h).scrollTop = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('abierta')));
}
function cerrarHoja() {
  const h = $('#hoja');
  if (h.hidden) return;
  if (H && H.tipo === 'qr') Escaner.apagar();
  if (h.contains(document.activeElement)) document.activeElement.blur();
  h.classList.remove('abierta');
  H = null;
  setTimeout(() => { if (!h.classList.contains('abierta')) { h.hidden = true; $('#hojaCuerpo').innerHTML = ''; encenderCamara(); } }, 260);
}
const hojaAbierta = () => !$('#hoja').hidden && $('#hoja').classList.contains('abierta');

/* =====================================================================
   La compra automática: los favoritos que faltan pasan solos a la lista
   (lo hace el móvil que ha cambiado algo, justo después de su cambio)
   ===================================================================== */
const minus = s => /^[A-ZÁÉÍÓÚÑ]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
async function revisarFavoritos() {
  const r = { añadidos: [], quitados: [], cambiados: [] }, favs = LA.lista('favoritos');
  for (const f of favs) {
    const tengo = tengoDe(f.alimento), enLista = pendienteDe(f.alimento);
    if (tengo < f.minimo) {
      const falta = Math.max(1, Math.ceil(f.minimo - tengo)), detalle = detalleFav(tengo, f.minimo);
      if (!enLista) {
        // Siempre el mismo identificador: si dos móviles lo apuntan a la vez sin cobertura, sigue siendo uno.
        const id = 'fav-' + f.id, conocido = LA.lista('alimentos').find(a => coincide(a.nombre, f.alimento));
        await LA.crear('compra', Object.assign(LA.uno('compra', id) ? {} : { id }, { alimento: f.alimento, cantidad: falta, unidad: f.unidad || 'uds',
          categoria: conocido ? conocido.categoria : adivinarCat(f.alimento), motivo: 'favorito', detalle, comprado: false }));
        r.añadidos.push(f.alimento);
      } else if (enLista.motivo === 'favorito' && (enLista.cantidad !== falta || enLista.detalle !== detalle)) {
        await LA.cambiar('compra', enLista.id, { cantidad: falta, detalle });
        r.cambiados.push(f.alimento);
      }
    } else if (enLista && enLista.motivo === 'favorito') { await LA.borrar('compra', enLista.id); r.quitados.push(f.alimento); }
  }
  // Lo que entró como favorito y ya no lo es, fuera de la lista
  for (const c of LA.lista('compra')) {
    if (!c.comprado && c.motivo === 'favorito' && !favs.some(f => coincide(f.alimento, c.alimento))) { await LA.borrar('compra', c.id); r.quitados.push(c.alimento); }
  }
  return r;
}
// Dos móviles sin cobertura pueden apuntar lo mismo: se queda uno, y los dos eligen el mismo.
async function quitarRepetidos() {
  const vistos = new Set();
  for (const c of LA.lista('compra').filter(x => !x.comprado).sort((a, b) => a.id < b.id ? -1 : 1)) {
    const k = norm(c.alimento);
    if (vistos.has(k)) await LA.borrar('compra', c.id).catch(() => {}); else vistos.add(k);
  }
}
function mensajeFav(r) {
  const t = [];
  if (r.añadidos.length) t.push(`Pasa a la lista: ${listaNatural(r.añadidos)}.`);
  if (r.quitados.length) t.push(`Ya no hace falta comprar ${listaNatural(r.quitados).toLowerCase()}.`);
  if (!t.length && r.cambiados.length) t.push('La lista de la compra se ha puesto al día.');
  return t.join(' ');
}

/* ---------- Meter y sacar de casa ---------- */
const enSitio = s => LA.lista('alimentos').filter(a => (a.sitio === 'despensa' ? 'despensa' : 'nevera') === s);
async function meter(x) {  // suma a lo que ya hay; si no hay, lo estrena en su sitio
  const cat = catDe(x.categoria, x.nombre), todo = x.sitio ? enSitio(x.sitio) : LA.lista('alimentos');
  const ya = todo.find(a => norm(a.nombre) === norm(x.nombre)) || todo.find(a => coincide(a.nombre, x.nombre));
  if (ya) { await LA.cambiar('alimentos', ya.id, { cantidad: Math.round(((Number(ya.cantidad) || 0) + x.cantidad) * 10) / 10, visto: ahoraLocal() }); return { id: ya.id, cant: x.cantidad }; }
  const n = await LA.crear('alimentos', { nombre: x.nombre, categoria: cat, cantidad: x.cantidad, unidad: x.unidad || 'uds', sitio: x.sitio || sitioDe(x.nombre, cat), caducidad: '', foto: '', visto: ahoraLocal() });
  return { id: n.id, cant: x.cantidad };
}
async function sacar(entro) {
  const a = entro && LA.uno('alimentos', entro.id);
  if (!a) return;
  const queda = Math.round(((Number(a.cantidad) || 0) - entro.cant) * 10) / 10;
  if (queda <= 0) await LA.borrar('alimentos', a.id); else await LA.cambiar('alimentos', a.id, { cantidad: queda });
}
// Se ha gastado uno. Al terminarse pasa a la compra, sea favorito o no.
async function gastar(nombre) {
  const a = LA.lista('alimentos').filter(x => coincide(x.nombre, nombre)).sort((x, y) => (norm(y.nombre) === norm(nombre)) - (norm(x.nombre) === norm(nombre)))[0];
  const deshacer = [], n = a ? a.nombre : nombre, queda = a ? Math.max(0, Math.round((a.cantidad - 1) * 10) / 10) : 0;
  if (a && queda <= 0) { await LA.borrar('alimentos', a.id); deshacer.push(() => LA.crear('alimentos', a)); }
  else if (a) { await LA.cambiar('alimentos', a.id, { cantidad: queda }); deshacer.push(() => LA.cambiar('alimentos', a.id, { cantidad: a.cantidad })); }
  if (queda <= 0 && !favDe(n) && !pendienteDe(n)) {
    const c = await LA.crear('compra', { alimento: n, cantidad: 1, unidad: a ? a.unidad : adivinarUnidad(n), categoria: a ? catDe(a.categoria, n) : adivinarCat(n), motivo: 'acabado', detalle: 'Se ha acabado', comprado: false });
    deshacer.push(() => LA.borrar('compra', c.id));
  }
  await revisarFavoritos();
  avisoBoton(queda > 0 ? `${n}: ${queda === 1 ? 'queda' : 'quedan'} ${cant(queda)}.` : `${n}, a la lista.`, 'Deshacer', () => intentar(async () => { for (const f of deshacer) await f(); await revisarFavoritos(); }));
}
async function ponerCasa(v) { if (LA.uno('casa', 'casa')) await LA.cambiar('casa', 'casa', v); else await LA.crear('casa', Object.assign({ id: 'casa' }, v)); }

/* =====================================================================
   Pintar
   ===================================================================== */
function pintarPronto() {
  if (pintarLuego) return;
  pintarLuego = true;
  requestAnimationFrame(() => { pintarLuego = false; pintar(false); });
}
// No se repinta lo que alguien está escribiendo: se espera a que salga del campo.
function escribiendoEn(el) {
  const a = document.activeElement;
  return el && a && a !== document.body && el.contains(a) && a.matches('input, textarea, select');
}
let esperaEscribir = false;
function pintar(forzar) {
  $('#nombresCasa').innerHTML = [...new Set(['alimentos', 'codigos'].flatMap(c => LA.lista(c).map(x => x.nombre)))].sort().map(n => `<option value="${esc(n)}">`).join('');
  if (!forzar && (menuAbierto || document.querySelector('.desliza.arrastrando'))) { setTimeout(pintarPronto, 350); return; }
  pintarCab(); pintarNav();
  const zona = { inicio: '#p-inicio', compra: '#compraLista', favoritos: '#favCuerpo', fotos: '#fotosCuerpo', casa: '#casaCuerpo', foto: '#fotoCuerpo' }[actual];
  if (!forzar && escribiendoEn($(zona))) { esperaEscribir = true; return; }
  if (actual === 'inicio') pintarInicio();
  else if (actual === 'compra') pintarCompra();
  else if (actual === 'favoritos') pintarFavoritos();
  else if (actual === 'fotos') pintarFotos();
  else if (actual === 'casa') pintarCasa();
  else if (actual === 'foto' && (forzar || F.paso === 'elegir')) pintarFoto();
}
document.addEventListener('focusout', () => setTimeout(() => { if (esperaEscribir && !escribiendoEn($('main'))) { esperaEscribir = false; pintarPronto(); } }, 50));

function pintarCab() {
  const yo = LA.yo();
  $('#cab').innerHTML = `<a class="marca" href="#inicio">${LOGO}<span class="wm"><em>Never</em>app</span></a>
    ${LA.red === 'sin-red' ? '<span class="directo sin">Sin conexión</span>' : LA.casa ? '<span class="directo">En directo</span>' : ''}
    <button class="yo" data-accion="ir-casa" aria-label="Tu casa" style="--c:${yo ? colorDe(yo.id) : '#1F7FA6'}">${yo ? esc(iniciales(yo.nombre)) : I.casa}</button>`;
}
function pintarNav() {
  const pend = LA.lista('compra').filter(c => !c.comprado).length;
  const nav = $('#nav');
  if (!nav.innerHTML) {
    nav.innerHTML = `<span class="lente" id="lente" aria-hidden="true"></span>
      <a href="#inicio" data-nav="inicio">${I.nevera}<span>Nevera</span></a>
      <a href="#compra" data-nav="compra">${I.cesta}<span>Compra</span><b class="chapa" id="chapa"></b></a>
      <button class="disparo" data-accion="disparo" aria-label="Apuntar algo">${I.mas}</button>
      <a href="#favoritos" data-nav="favoritos">${I.estrella}<span>Favoritos</span></a>
      <a href="#fotos" data-nav="fotos">${I.foto}<span>Fotos</span></a>`;
  }
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('activa', a.dataset.nav === actual));
  $('#chapa').textContent = pend || '';
  ponerLente(true);
}

/* ---------- La frase de la portada: «Never sin huevos» (el never es el de Neverapp) ---------- */
function fraseNever(faltan, pend, favs) {
  const xs = faltan.map(f => f.alimento);
  pend.forEach(c => { if (!xs.some(x => coincide(x, c.alimento))) xs.push(c.alimento); });
  const [uno, ...mas] = xs.map(minus);
  if (uno) return ['sin ' + uno, !mas.length ? 'ya está en la lista' : mas.length < 3 ? mas.map(x => 'ni ' + x).join(' ') : `ni ${mas[0]} ni ${mas.length - 1} cosas más`,
    mas.length ? 'Todo apuntado en la lista de la compra.' : 'Cuando lo compres, táchalo y vuelve solo a la nevera.'];
  if (!LA.lista('alimentos').length) return ['vacía', 'empieza por lo que tienes', 'Apunta lo que tienes y marca con la estrella lo que no puede faltar: si se acaba, irá solo a la lista.'];
  const dias = [['te falta nada', 'lo tienes todo en casa'], ['vacía', 'hoy no pisas el súper']];  // un día una y otro día otra
  return [...dias[new Date().getDate() % 2], favs.length ? 'No hace falta comprar nada.' : 'Marca con la estrella lo que no puede faltar: si se acaba, irá solo a la lista.'];
}

/* ---------- Inicio: la nevera de casa, con sus imanes ---------- */
function pintarInicio() {
  const favs = LA.lista('favoritos');
  const faltan = favs.filter(f => tengoDe(f.alimento) < f.minimo);
  const pend = LA.lista('compra').filter(c => !c.comprado);
  const casa = LA.uno('casa', 'casa') || {};
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), frase = fraseNever(faltan, pend, favs);
  $('#inicioHoy').innerHTML = `<div class="hoy">
    <p class="fecha">${esc(fecha.charAt(0).toUpperCase() + fecha.slice(1))}</p>
    <h1 class="titular"><em>Never</em> ${esc(frase[0])}<small>${esc(frase[1])}</small></h1>
    <p class="sub">${frase[2]}</p>
  </div>`;
  $('#puertas').innerHTML = [['nevera', 'Nevera'], ['despensa', 'Despensa'], ['lista', 'Ver en lista']]
    .map(([v, t]) => `<button data-accion="vista" data-v="${v}" aria-pressed="${vista === v}">${t}</button>`).join('');
  // Arriba, el congelador cerrado con los imanes: la nota de casa y la lista de la compra
  const nota = `<button class="papel nota${casa.nota ? '' : ' vacia'}" data-accion="iman" aria-label="Nota del imán de la nevera"><span class="bola"></span>
      ${casa.nota ? esc(casa.nota) : 'Deja una nota para la casa'}
      <small>${casa.nota ? `${esc(nombreDe(casa.nota_por))}, ${esc(deCuando(casa.nota_cuando).replace(/^de /, '').replace(/^del /, 'el '))}` : 'Toca para escribir'}</small></button>`;
  const lista = `<a class="papel lista" href="#compra" aria-label="Ver la lista de la compra"><span class="bola roja"></span>
      <b>Para comprar</b>
      <ul>${pend.length ? pend.slice(0, pend.length > 4 ? 3 : 4).map(c => `<li>${esc(c.alimento)}</li>`).join('') : '<li>Nada, de momento</li>'}
        ${pend.length > 4 ? `<li class="mas">y ${pend.length - 3} más</li>` : ''}</ul>
      <em>Ver la lista</em></a>`;
  const pie = '<div class="pies"><i></i><i></i></div><div class="suelo"></div>';
  $('#neveraCaja').innerHTML = vista === 'despensa'
    ? `<div class="mueble despensa">
        <div class="cornisa"><span class="placa-madera">Despensa</span></div>
        <div class="interior">${dentroDe('despensa', favs)}</div>
        <div class="zocalo"></div>
      </div>${pie}`
    : `<div class="mueble nevera">
        <div class="congelador"><span class="tirador"></span>${nota}${lista}</div>
        <div class="interior"><span class="rail izq"></span><span class="rail der"></span>${vista === 'lista' ? inventarioHTML(favs) : dentroDe('nevera', favs)}</div>
        <div class="zocalo"><span class="rejilla"></span><span class="placa">neverapp</span><span class="rejilla"></span></div>
      </div>${pie}`;
  // Mantener pulsado un alimento abre su menú (como en ByCash)
  $('#neveraCaja').querySelectorAll('.dibujo[data-id], .inv-fila[data-id]').forEach(prepararAlimento);
}
// Dentro de la nevera (o la despensa): la última foto y las baldas con los alimentos dibujados
function dentroDe(sitio, favs) {
  const cosas = LA.lista('alimentos').filter(a => (a.sitio === 'despensa' ? 'despensa' : 'nevera') === sitio);
  const ult = ultimoEscaneo(sitio), imgs = ult ? (ult.imagenes || []) : [];
  const nCosas = `${cosas.length} ${cosas.length === 1 ? 'cosa' : 'cosas'}`;
  const cab = `<div class="interior-cab">
    ${ult ? `<button class="ult" data-accion="hist" data-id="${esc(ult.id)}" aria-label="Ver las fotos de ${laSitio(sitio)}">
        <span class="mini-fotos">${imgs.slice(0, 2).map(f => `<i style="${fondoFoto(f)}"></i>`).join('')}</span>
        <span class="ult-txt"><b>Foto ${esc(deCuando(ult.fecha))}</b><small>${nCosas}${imgs.length > 1 ? ` · ${imgs.length} fotos` : ''}</small></span></button>`
      : `<p class="ult"><span class="ult-txt"><b>Sin fotos todavía</b><small>${cosas.length ? `${nCosas} ${cosas.length === 1 ? 'apuntada' : 'apuntadas'}` : 'Aún no hay nada apuntado'}</small></span></p>`}
    <button class="cam" data-accion="foto-sitio" data-sitio="${sitio}" aria-label="Hacer fotos a ${laSitio(sitio)}">${I.camara}</button>
  </div>`;
  if (!cosas.length) {
    return cab + `<div class="nevera-vacia">${dibujoDe('Leche', 'Lácteos y huevos').svg}
      <b>${sitio === 'nevera' ? 'Tu nevera está vacía' : 'Tu despensa está vacía'}</b>Toca el + y escribe lo que tengas, dilo o escanea la nevera.
      <button class="btn menta" data-accion="disparo">${I.codigo}Empezar</button></div>`;
  }
  const zonas = ZONAS[sitio], reparto = zonas.map(() => []);
  cosas.forEach(a => {
    let i = zonas.findIndex(z => z.cats && z.cats.includes(catDe(a.categoria, a.nombre)));
    if (i < 0) i = zonas.findIndex(z => z.resto);
    reparto[Math.max(0, i)].push(a);
  });
  // Lo primero que se ve de cada balda: los favoritos que faltan, luego los favoritos y luego lo demás
  const peso = a => { const f = favs.find(x => coincide(x.alimento, a.nombre)); return f ? (tengoDe(f.alimento) < f.minimo ? 0 : 1) : 2; };
  return cab + zonas.map((z, i) => z.ocultarVacia && !reparto[i].length ? ''
    : zonaHTML(z, reparto[i].sort((a, b) => peso(a) - peso(b) || ordenCat(a, b)), favs, sitio + ':' + z.id)).join('');
}
// Una balda: una fila de alimentos y, si hay más, «Ver N más» en el canto para desplegar el resto
function zonaHTML(z, cosas, favs, clave) {
  const abierta = abiertas.has(clave), resto = cosas.length - POR_FILA;
  const vistas = abierta || resto <= 0 ? cosas : cosas.slice(0, POR_FILA);
  return `<section class="zona${z.forma ? ' ' + z.forma : ''}${resto > 0 ? ' con-mas' : ''}" aria-label="${esc(z.nombre)}">
    <div class="estante">${cosas.length ? vistas.map(a => dibujoHTML(a, favs)).join('') : '<p class="vacio">Nada por aquí</p>'}</div>
    <span class="canto"></span>
    <span class="etq">${esc(z.nombre)}</span>
    ${resto > 0 ? `<button class="mas-zona" data-accion="zona" data-z="${esc(clave)}" aria-expanded="${abierta}"
      aria-label="${abierta ? 'Ver menos' : `Ver ${resto} más de ${esc(z.nombre)}`}"><span>${abierta ? 'Ver menos' : `Ver ${resto} más`}${I.abajo}</span></button>` : ''}
  </section>`;
}
// Las palabras largas se parten por una sílaba («Mante-quilla», «hambur-guesa») con un guion invisible que solo sale si hace falta
const VOCAL = /[aeiouáéíóúü]/i, GRUPOS = /^(ll|rr|ch|[bcdfgkpt][lr])$/i;
function partir(texto) {
  return esc(texto).split(' ').map(w => {
    if (w.length < 10 || /&/.test(w)) return w;
    let mejor = -1;
    for (let i = 4; i <= w.length - 4; i++) {
      const a = w[i - 1], b = w[i], c = w[i + 1] || '';
      const corte = (VOCAL.test(a) && !VOCAL.test(b) && VOCAL.test(c))                               // ma-te
        || (!VOCAL.test(a) && !VOCAL.test(b) && VOCAL.test(w[i - 2] || '') && !GRUPOS.test(a + b));  // bur-gue
      if (corte && (mejor < 0 || Math.abs(i - w.length / 2) < Math.abs(mejor - w.length / 2))) mejor = i;
    }
    return mejor < 0 ? w : w.slice(0, mejor) + '&shy;' + w.slice(mejor);
  }).join(' ');
}
function dibujoHTML(a, favs) {
  const fav = favs.find(x => coincide(x.alimento, a.nombre));
  const poco = fav && tengoDe(fav.alimento) < fav.minimo;
  const d = dibujoDe(a.nombre, a.categoria), c = Number(a.cantidad) || 0;
  // Si se pueden contar, se dibujan hasta tres; si hay más, lo dice la chapa
  const n = d.contable && !['paquetes', 'bolsas', 'mallas', 'bandejas', 'kg', 'tápers'].includes(a.unidad) ? Math.min(Math.max(1, Math.round(c)), 3) : 1;
  return `<button class="dibujo${poco ? ' poco' : ''}" data-accion="cosa" data-id="${esc(a.id)}" aria-label="${esc(a.nombre)}: ${esc(cantUd(c, a.unidad))}">
    <span class="pila n${n}">${d.svg.repeat(n)}</span>
    ${c !== n ? `<span class="cant">${cant(c)}</span>` : ''}
    ${fav ? `<span class="fav-mini">${I.estrella}</span>` : ''}
    <span class="nom">${partir(a.nombre)}</span></button>`;
}
// Ver en lista: todo lo que hay en casa, por categorías
function inventarioHTML(favs) {
  const alim = LA.lista('alimentos');
  const nD = alim.filter(a => a.sitio === 'despensa').length, nN = alim.length - nD;
  const grupos = CATS.map(cat => ({ cat, cosas: alim.filter(a => catDe(a.categoria, a.nombre) === cat).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) })).filter(g => g.cosas.length);
  const todasAbiertas = grupos.length && grupos.every(g => catsAbiertas.has(g.cat));
  const pocoDe = a => { const f = favs.find(x => coincide(x.alimento, a.nombre)); return f && tengoDe(f.alimento) < f.minimo ? f : null; };
  return `<div class="inventario">
    <div class="inv-cab"><div><b>Todo lo que tienes</b><span>${alim.length} cosas: ${nN} en la nevera y ${nD} en la despensa</span></div>
      ${grupos.length ? `<button class="inv-todas" data-accion="cats-todas">${todasAbiertas ? 'Cerrar todas' : 'Abrir todas'}</button>` : ''}</div>
    ${grupos.map(g => {
      // Cada categoría, plegada: su nombre, cuántas cosas hay y sus dibujos en pequeño. Al tocarla, se despliega.
      const abierta = catsAbiertas.has(g.cat), nPoco = g.cosas.filter(pocoDe).length;
      return `<section class="inv-cat${abierta ? ' abierta' : ''}">
        <button class="inv-cat-cab" data-accion="cat-toggle" data-c="${esc(g.cat)}" aria-expanded="${abierta}">
          <i class="punto" style="background:${colorCat(g.cat)}"></i><span class="t">${esc(g.cat)}</span>
          <span class="num${nPoco ? ' poco' : ''}" title="${nPoco ? `${nPoco} por debajo del mínimo` : ''}">${g.cosas.length}</span>${I.abajo}
          ${abierta ? '' : `<span class="inv-minis" aria-hidden="true">${g.cosas.slice(0, 6).map(a => dibujoDe(a.nombre, a.categoria).svg).join('')}${g.cosas.length > 6 ? `<em>+${g.cosas.length - 6}</em>` : ''}</span>`}
        </button>
        ${abierta ? g.cosas.map(a => {
          const fav = favs.find(x => coincide(x.alimento, a.nombre)), poco = pocoDe(a);
          return `<button class="inv-fila${poco ? ' poco' : ''}" data-accion="cosa" data-id="${esc(a.id)}">${dibujoDe(a.nombre, a.categoria).svg}
            <span class="n">${esc(a.nombre)}${fav ? I.estrella : ''}<small>${sitioTxt(a.sitio)}${poco ? ` · mínimo ${cant(poco.minimo)}: en la lista` : ''}</small></span>
            <span class="c">${esc(cantUd(a.cantidad, a.unidad))}</span></button>`;
        }).join('') : ''}
      </section>`;
    }).join('') || '<p class="nada" style="padding:16px 14px">Aún no hay nada apuntado. Toca el + de abajo para empezar.</p>'}
  </div>`;
}

/* ---------- La compra ---------- */
function porque(c) {
  if (c.comprado) return `${I.check} ${c.compradoPor === (LA.yo() || {}).id ? 'Lo tachaste tú' : 'Lo tachó ' + esc(nombreDe(c.compradoPor))} ${esc(cuando(c.compradoEn || c.actualizado || c.creado))}`;
  if (c.motivo === 'favorito') return `${I.estrella} Favorito · ${esc((c.detalle || '').toLowerCase())}`;
  if (c.motivo === 'acabado') return esc(c.detalle || 'Se acabó');
  const yo = LA.yo();
  return yo && c.autor === yo.id ? `Lo añadiste tú ${esc(cuando(c.creado))}` : `Lo pidió ${esc(nombreDe(c.autor))} ${esc(cuando(c.creado))}`;
}
function filaCompra(c) {
  return `<div class="fila${c.comprado ? ' hecha' : ''}" data-id="${esc(c.id)}">
    <button class="check" data-accion="tachar" data-id="${esc(c.id)}" aria-label="${c.comprado ? 'Destachar' : 'Tachar'} ${esc(c.alimento)}"><span>${I.check}</span></button>
    <button class="info" data-accion="item-compra" data-id="${esc(c.id)}">
      <span class="nombre">${esc(c.alimento)}<em>${esc(c.unidad === 'uds' || !c.unidad ? '× ' + cant(c.cantidad) : cantUd(c.cantidad, c.unidad))}</em></span>
      <span class="porque ${c.comprado ? '' : esc(c.motivo)}">${porque(c)}</span>
    </button>
  </div>`;
}
function pintarCompra() {
  const items = LA.lista('compra').sort((a, b) => (a.creado || '').localeCompare(b.creado || ''));
  const pend = items.filter(c => !c.comprado), hechos = items.filter(c => c.comprado);
  const nFav = pend.filter(c => c.motivo === 'favorito').length;
  const yo = LA.yo(), otros = LA.lista('equipo').filter(p => !yo || p.id !== yo.id);
  $('#compraCab').innerHTML = `<div class="compra-cab">
    <p class="fecha casa-av"><span class="avs">${(LA.casa ? otros : yo ? [yo] : []).slice(0, 4).map(p => avatar(p)).join('')}</span>${LA.casa ? 'Compartida con ' + (esc(listaNatural(otros.map(p => p.nombre))) || 'tu casa') : 'Solo en este móvil'}</p>
    <h1 class="titulo-p">La compra</h1>
    <p class="sub">${pend.length} por comprar${nFav ? ` · <b>${nFav}</b> de tus favoritos` : ''}</p>
  </div>`;
  const sug = LA.lista('favoritos').filter(f => !pendienteDe(f.alimento)).map(f => f.alimento);
  $('#compraSug').innerHTML = sug.length ? `<span class="lbl">Tus favoritos:</span>` + sug.map(n => `<button class="chip" data-accion="sugerencia" data-n="${esc(n)}">${I.mas}${esc(n)}</button>`).join('') : '';
  let html = preguntarAvisos() ? `<section class="bloque avisame">${I.campana}<div><b>¿Te aviso?</b><p>Cuando ${esc(otros.length === 1 ? otros[0].nombre : 'los de casa')} ${otros.length === 1 ? 'añada' : 'añadan'} algo a la lista o ${otros.length === 1 ? 'haga' : 'hagan'} la compra.</p></div>
      <button class="btn menta" data-accion="avisos-si">Avísame</button><button class="btn fantasma" data-accion="avisos-no">Ahora no</button></section>` : '';
  if (!pend.length) html += `<div class="vacia-lista"><b>No falta nada</b>Cuando se acabe un favorito, aparecerá aquí solo. Y cualquiera de casa puede añadir cosas arriba.</div>`;
  CATS.forEach(cat => {
    const del = pend.filter(c => catDe(c.categoria, c.alimento) === cat);
    if (del.length) html += `<section class="grupo"><h2>${esc(cat)}</h2><div class="filas">${del.map(filaCompra).join('')}</div></section>`;
  });
  if (hechos.length) {
    html += `<section class="carro"><div class="carro-cab"><h2>En el carro · ${hechos.length}</h2></div>
      <div class="filas">${hechos.map(filaCompra).join('')}</div>
      <button class="btn menta" data-accion="compra-hecha">${I.check}Compra hecha</button></section>`;
  }
  html += `<p class="nota-pie">Lo que tachas ya cuenta como en casa. Si luego pasas su código, no se apunta dos veces.</p>
    <div class="compra-acciones">
      <button class="btn secundario" data-accion="copiar">${I.copiar}Copiar la lista</button>
      <button class="btn secundario" data-accion="mandar-lista">${I.compartir}Mandarla</button>
    </div>`;
  $('#compraLista').innerHTML = html;
  $('#compraLista').querySelectorAll('.fila[data-id]').forEach(prepararFilaCompra);
}

/* ---------- Favoritos ---------- */
function medidor(tengo, minimo) {
  const t = Math.floor(tengo), total = Math.min(Math.max(minimo, t), 10);
  let h = '';
  for (let i = 0; i < total; i++) h += `<i class="${i >= t ? 'hueco' : i >= minimo ? 'extra' : ''}"></i>`;
  if (Math.max(minimo, t) > 10) h += `<em>+${Math.max(minimo, t) - 10}</em>`;
  return h;
}
function pintarFavoritos() {
  const favs = LA.lista('favoritos').sort((a, b) => a.alimento.localeCompare(b.alimento, 'es'));
  const est = favs.map(f => ({ f, tengo: tengoDe(f.alimento) })).sort((a, b) => (b.tengo < b.f.minimo) - (a.tengo < a.f.minimo));
  const faltan = est.filter(x => x.tengo < x.f.minimo);
  $('#favCuerpo').innerHTML = `<div class="pag-cab">
      <p class="fecha">Favoritos · ${favs.length}</p>
      <h1 class="titulo-p">Lo que no puede faltar</h1>
      <p class="sub">Si queda menos del mínimo, pasa solo a la lista de la compra. ${faltan.length ? `Ahora faltan <b>${faltan.length}</b>.` : 'Ahora no falta ninguno.'}</p>
    </div>
    ${favs.length ? `<div class="filas">${est.map(({ f, tengo }) => {
      const falta = tengo < f.minimo;
      return `<div class="fav${falta ? ' falta' : ''}" data-id="${esc(f.id)}">
        <button class="fav-info" data-accion="fav-hoja" data-id="${esc(f.id)}">
          <span class="nombre">${esc(f.alimento)}</span>
          <span class="medidor" aria-hidden="true">${medidor(tengo, f.minimo)}</span>
          <span class="estado">${falta ? `Tienes ${cant(tengo)} de ${cant(f.minimo)} · en la lista` : `Tienes ${cant(tengo)} · bien`}${f.marca ? ` · ${esc(f.marca)}` : ''}</span>
        </button>
        <div class="stepper" role="group" aria-label="Mínimo de ${esc(f.alimento)}">
          <button data-accion="fav-paso" data-id="${esc(f.id)}" data-d="-1" aria-label="Bajar el mínimo">${I.menos}</button>
          <output><small>mín.</small>${cant(f.minimo)}</output>
          <button data-accion="fav-paso" data-id="${esc(f.id)}" data-d="1" aria-label="Subir el mínimo">${I.mas}</button>
        </div>
      </div>`;
    }).join('')}</div>` : `<div class="vacia-lista"><b>Sin favoritos todavía</b>Toca un alimento de la nevera y márcalo con la estrella, o añádelo aquí abajo.</div>`}`;
  const nombres = [...new Set(LA.lista('alimentos').map(a => a.nombre))].sort((a, b) => a.localeCompare(b, 'es'));
  const sug = nombres.filter(n => !favDe(n)).slice(0, 10);
  $('#favSug').innerHTML = sug.length ? `<span class="lbl">De tu nevera:</span>` + sug.map(n => `<button class="chip" data-accion="fav-sugerida" data-n="${esc(n)}">${I.estrella}${esc(n)}</button>`).join('') : '';
  $('#favCuerpo').querySelectorAll('.fav[data-id]').forEach(prepararFavorito);
}

/* ---------- Historial: cada vez que se hicieron fotos ---------- */
function pintarFotos() {
  const todas = repasosDe('nevera').concat(repasosDe('despensa'));
  let html = `<div class="pag-cab">
      <p class="fecha">Fotos · ${todas.length} ${todas.length === 1 ? 'repaso' : 'repasos'}</p>
      <h1 class="titulo-p">Así estaba tu nevera</h1>
      <p class="sub">Toca un repaso para ver sus fotos en grande, también desde el súper. Se guardan los 5 últimos de cada sitio.</p>
    </div>`;
  ['nevera', 'despensa'].forEach(sitio => {
    const fs = todas.filter(f => f.sitio === sitio);
    html += `<div class="hist-cab"><h2>${sitioTxt(sitio)}</h2><span>${fs.length ? `${fs.length} ${fs.length === 1 ? 'repaso' : 'repasos'}` : 'sin fotos'}</span>
        <button class="cam" data-accion="foto-sitio" data-sitio="${sitio}" aria-label="Hacer fotos a ${laSitio(sitio)}">${I.camara}</button></div>
      <div class="escaneos">${fs.length ? fs.map((f, i) => {
        const imgs = f.imagenes || [], n = (f.items || []).length;
        return `<button class="escaneo${i === 0 ? ' ultima' : ''}" data-accion="hist" data-id="${esc(f.id)}">
          <span class="tira-mini">${imgs.slice(0, 3).map(im => `<i style="${fondoFoto(im)}"></i>`).join('')}</span>
          <span class="esc-txt"><b>${esc(etiquetaDia(f.fecha))}</b><span>${n ? `${n} ${n === 1 ? 'cosa' : 'cosas'} · ` : ''}${imgs.length} ${imgs.length === 1 ? 'foto' : 'fotos'} · ${esc(nombreDe(f.autor))}</span></span>
        </button>`;
      }).join('') : `<p class="nada">Aún no hay fotos de ${laSitio(sitio)}.</p>`}</div>`;
  });
  $('#fotosCuerpo').innerHTML = html;
}
function hojaHistorial(id) {
  const f = repasoDe(id);
  if (!f) return;
  const items = (f.items || []).slice().sort(ordenCat);
  abrirHoja(`<div class="hfotos">${(f.imagenes || []).map(im => `<i style="${fondoFoto(im)}"></i>`).join('')}</div>
    <p class="paso-num">${sitioTxt(f.sitio)}</p>
    <h2 class="h2">${esc(fechaLarga(f.fecha))}</h2>
    <p class="instr">Fotos de ${esc(nombreDe(f.autor))}${items.length ? ` · se ${items.length === 1 ? 'apuntó 1 cosa' : `apuntaron ${items.length} cosas`}` : ''}</p>
    ${items.length ? `<ul class="hitems">${items.map(i => `<li>${dibujoDe(i.nombre, i.categoria).svg}<span>${esc(i.nombre)}</span><b>${esc(cantUd(i.cantidad, i.unidad))}</b></li>`).join('')}</ul>` : ''}
    <div class="hoja-acciones"><button class="btn menta" data-accion="foto-sitio" data-sitio="${esc(f.sitio)}">${I.camara}Hacer fotos nuevas a ${laSitio(f.sitio)}</button><button class="btn peligro" data-accion="repaso-borrar" data-id="${esc(f.id)}">Borrar estas fotos</button></div>`);
}

/* =====================================================================
   Apuntar lo que hay: escanear códigos, decirlo o hacer una foto
   ===================================================================== */
const MAX_FOTOS = 6;
function flujoNuevo(sitio, modo) {
  return { paso: 'elegir', modo: modo || 'escanear', sitio: sitio || (vista === 'despensa' ? 'despensa' : 'nevera'), imagenes: [], items: [], quitar: [], marcas: {}, texto: '', resultado: null };
}
function irAFoto(sitio, modo, o = {}) {
  F = Object.assign(flujoNuevo(sitio, modo || 'foto'), { destino: o.destino || 'casa' }); gastando = !!o.gastar;
  cerrarHoja();
  if (location.hash === '#foto') { pintar(true); window.scrollTo(0, 0); encenderCamara(); } else location.hash = '#foto';
}
const conCamara = () => actual === 'foto' && F && F.paso === 'elegir' && F.modo === 'escanear';
function pintarFoto() {
  if (!F) F = flujoNuevo();
  const cuerpo = $('#fotoCuerpo'), cab = $('#fotoCab'), donde = laSitio(F.sitio), imgs = F.imagenes, elegir = F.paso === 'elegir';
  $('#camaraCaja').hidden = !conCamara();
  cab.innerHTML = !elegir ? '' : `<div class="flujo">
      <div class="puertas modos" role="group" aria-label="Cómo lo apuntas" style="margin-top:0">${[['decir', 'Decirlo'], ['foto', 'Escanear nevera'], ['escanear', 'Código de barras']].map(([v, t]) => `<button data-accion="f-modo" data-v="${v}" aria-pressed="${F.modo === v}">${t}</button>`).join('')}</div>
      ${F.modo === 'escanear' ? `<h1 class="h1" style="margin-top:22px">${gastando ? '¿Qué se ha acabado?' : 'Pasa los códigos de la compra'}</h1>
        ${gastando ? '<p class="lead">Pasa el envase vacío antes de tirarlo: se descuenta y va a la lista.</p>' : ''}` : ''}</div>`;
  if (elegir && F.modo === 'escanear') {
    cuerpo.innerHTML = `<div class="flujo" style="padding-top:0">${gastando ? `<button class="btn secundario" data-accion="gastar-nombre" style="margin-top:18px">Buscarlo por su nombre</button>` : bandejaHTML()}
      <button class="enlace" data-accion="f-gastando">${gastando ? 'Volver a guardar la compra' : '¿Se ha acabado algo? Pasa su código'}</button></div>`;
  } else if (elegir && F.modo === 'decir') {
    cuerpo.innerHTML = `<div class="flujo" style="padding-top:0"><h1 class="h1" style="margin-top:22px">${F.destino === 'compra' ? 'Dime lo que falta' : 'Dime lo que hay'}</h1>
      <p class="lead">Toca el micrófono del teclado y ve diciéndolo, o escríbelo.</p>
      <label class="campo"><textarea id="dictado" aria-label="${F.destino === 'compra' ? 'Lo que falta' : 'Lo que hay'}" placeholder="Dos bricks de leche, media docena de huevos, tomates y un bote de garbanzos">${esc(F.texto)}</textarea></label>
      <div id="dictadoVe"></div>${F.destino === 'compra' ? '' : bandejaHTML()}</div>`;
    verDictado();
  } else if (elegir) {
    const ult = ultimoEscaneo(F.sitio), nAhora = enSitio(F.sitio).length;
    cuerpo.innerHTML = `<div class="flujo" style="padding-top:0">
      <h1 class="h1" style="margin-top:22px">Hazle una foto a ${donde}</h1>
      <p class="lead">Con la puerta bien abierta y la luz encendida. Así la miras desde el súper.</p>
      <div class="puertas dos" role="group" aria-label="Dónde">${['nevera', 'despensa'].map(s => `<button data-accion="f-sitio" data-v="${s}" aria-pressed="${F.sitio === s}">${sitioTxt(s)}</button>`).join('')}</div>
      ${imgs.length ? `
        <div class="bandeja">${imgs.map((f, i) => `<div class="ft" style="${fondoFoto(f)}"><span>${i + 1}</span>
            <button data-accion="f-quitar-foto" data-i="${i}" aria-label="Quitar la foto ${i + 1}">${I.x}</button></div>`).join('')}
          ${imgs.length < MAX_FOTOS ? `<label class="mas" for="inCamara" role="button">${I.camara}Otra foto</label>` : ''}</div>
        ${conIA() ? '<button class="btn menta" data-accion="f-ia">Que la IA apunte lo que se ve</button>' : ''}
        <button class="btn ${conIA() ? 'secundario' : 'principal'}" data-accion="f-guardar-solo">${I.check}Guardar ${conIA() ? 'solo ' : ''}${imgs.length === 1 ? 'la foto' : 'las fotos'}</button>
        ${conIA() ? '' : `<button class="btn secundario" data-accion="f-ia">Que la IA apunte lo que se ve</button>`}`
      : `
        <div class="visor">${ult ? `<div class="visor-foto" style="${fondoFoto(ult.imagenes[0])}"></div>
            <p class="visor-pie"><span>Última vez <b>${esc(cuando(ult.fecha))}</b></span><span>${nAhora} ${nAhora === 1 ? 'cosa' : 'cosas'}</span></p>`
          : `<div class="visor-vacio">${I.camara}<p>Aún no hay fotos de ${donde}</p></div>`}</div>
        <label class="btn menta" for="inCamara" role="button">${I.camara}Hacer la foto</label>
        <label class="btn secundario" for="inGaleria" role="button">${I.foto}Elegir de la galería</label>
        <p class="letra-peq">Las fotos se quedan en ${LA.casa ? 'los móviles de tu casa' : 'tu móvil'}.</p>`}
    </div>`;
  } else if (F.paso === 'ia') {
    const una = imgs.length === 1, fotos = una ? 'la foto' : 'las fotos', como = iaDe(), paso = (t, x) => `<li><b>${t}</b>${x || ''}</li>`, instr = t => `<p class="instr">${t}</p>`;
    const traer = paso('Tráela con un toque', F.aMano ? `<label class="campo" style="margin-top:8px"><textarea id="respuestaIA" aria-label="La respuesta de la IA" placeholder="2 bricks de leche entera&#10;6 huevos…">${esc(F.texto)}</textarea></label>
          <button class="btn principal" data-accion="f-leer">Ver lo que ha apuntado</button>` : `<button class="btn principal" data-accion="f-pegar">Pegar la respuesta</button>
          <button class="enlace" data-accion="f-amano">Pegarla a mano</button>`);
    cuerpo.innerHTML = `<div class="flujo"><p class="paso-num">Fotos a ${donde}</p>${como === 'preguntar' ? `
      <h1 class="h1">¿Qué IA tienes?</h1><p class="lead">Para sacar la lista de una foto hace falta una. Solo te lo pregunto una vez.</p>
      ${opcionesIA()}` : como === 'no' ? `
      <h1 class="h1">Para esto hace falta una IA</h1><p class="lead">Es la que mira la foto y saca la lista. Sin ella, la foto se guarda igual y lo que hay lo apuntas tú en un momento.</p>
      <button class="btn menta" data-accion="ia-sin" data-v="decir">${I.micro}Decirlo de viva voz</button>
      <button class="btn secundario" data-accion="ia-sin" data-v="escanear">${I.codigo}Pasar los códigos de barras</button>
      <button class="btn secundario" data-accion="f-guardar-solo">${I.check}Guardar solo ${fotos}</button>
      <p class="letra-peq">ChatGPT y Gemini tienen versión gratis.</p>
      <button class="enlace" data-accion="ia-cambiar">Ya tengo una IA</button>` : como === 'activar' ? `
      <h1 class="h1">Activa la IA</h1><p class="lead">Una sola vez. Es gratis y usa la IA de tu iPhone.</p>
      <ol class="pasos">${paso('Añade el atajo', instr('Toca «Añadir atajo» en lo que se abre y vuelve aquí.') + '<button class="btn menta" data-accion="ia-atajo">Añadir el atajo</button>')}
        ${imgs.length ? paso(`Pruébalo con ${una ? 'tu foto' : 'tus fotos'}`, instr('La primera vez pide permisos: di que sí.') + '<button class="btn principal" data-accion="ia-lista">Ya está: probarlo</button>') : paso('Vuelve aquí y hazle una foto', '<button class="btn principal" data-accion="ia-lista">Ya está</button>')}</ol>
      <p class="letra-peq">Hace falta Apple Intelligence: iPhone 15 Pro o más nuevo.</p>
      <button class="enlace" data-accion="ia-cambiar">Usar otra IA</button>` : como === 'atajo' ? `
      <h1 class="h1">Tu iPhone está leyendo ${fotos}</h1><p class="lead">Cuando el atajo acabe y estés de vuelta, trae la lista.</p>
      ${F.aMano ? `<label class="campo" style="margin-top:18px"><textarea id="respuestaIA" aria-label="La respuesta de la IA" placeholder="2 bricks de leche entera&#10;6 huevos…">${esc(F.texto)}</textarea></label>
      <button class="btn menta" data-accion="f-leer">Ver lo que ha apuntado</button>` : `<button class="btn menta" style="margin-top:18px" data-accion="f-pegar">${I.check}Pegar la lista</button>`}
      <button class="btn secundario" data-accion="f-lanzar">Abrir otra vez el atajo</button>
      <button class="enlace" data-accion="ia-activar">¿No va? Revisa el atajo o usa otra IA</button>` : `
      <h1 class="h1">Que la lea tu IA</h1>
      <ol class="pasos">${paso(`Mándale ${fotos}`, instr('Elige tu app: ChatGPT, Gemini, Claude… Lo que tiene que hacer ya va copiado: pégalo si no sale solo.') + `<button class="btn menta" data-accion="f-mandar">${I.compartir}Mandar ${fotos} a mi IA</button>`) + paso('Copia su respuesta y vuelve aquí')}${traer}</ol>
      <button class="enlace" data-accion="ia-cambiar">Usar otra IA</button>`}
      <button class="btn fantasma" data-accion="f-atras">Volver a las fotos</button></div>`;
  } else if (F.paso === 'revisar') {
    prepararQuitar();
    const n = F.items.length;
    cuerpo.innerHTML = `<div class="flujo">
      <div class="rev-cab">
        <button class="rev-foto" data-accion="f-ampliar" style="${fondoFoto(imgs[0])}" aria-label="Ver las fotos en grande">${imgs.length > 1 ? `<em>${imgs.length}</em>` : ''}</button>
        <div><p class="paso-num">${sitioTxt(F.sitio)}</p>
          <h1 class="h2">Tu IA ha visto ${n} ${n === 1 ? 'cosa' : 'cosas'}</h1></div>
      </div>
      <p class="instr" style="margin-top:14px">Revisa nombres y cantidades antes de guardar.</p>
      <div class="rev-lista">${F.items.map(filaRevision).join('') || '<p class="nada" style="padding:14px">Nada todavía.</p>'}</div>
      <button class="anadir-fila" data-accion="f-anadir">${I.mas}Añadir algo que no ha visto</button>
      ${F.quitar.length ? `<h2 class="h3">Ya no sale en las fotos</h2>
        <p class="instr">Al guardar, se quita de ${donde}. Marca lo que siga ahí.</p>
        <div class="rev-lista">${F.quitar.map(q => `<div class="q${q.mantener ? ' mantener' : ''}">${dibujoDe(q.nombre, q.categoria).svg}
          <div class="q-txt"><b>${esc(q.nombre)}</b><span class="${q.fav && !q.mantener ? 'f' : ''}">${esc(cantUd(q.cantidad, q.unidad))}${q.fav ? (q.mantener ? ' · favorito' : ' · favorito: irá a la lista') : ''}</span></div>
          <button class="chip${q.mantener ? ' on' : ''}" data-accion="f-mantener" data-id="${esc(q.id)}" aria-pressed="${q.mantener}">Sigue aquí</button>
          ${q.fav ? '' : `<button class="chip${q.compra && !q.mantener ? ' on' : ''}" data-accion="f-acompra" data-id="${esc(q.id)}" aria-pressed="${q.compra}">A la compra</button>`}
        </div>`).join('')}</div>` : ''}
      <div class="hoja-acciones">
        <button class="btn principal" data-accion="f-guardar" id="btnGuardarRev">${I.check}Guardar en ${donde}</button>
        <button class="btn fantasma" data-accion="f-descartar">Descartar las fotos</button>
      </div>
    </div>`;
  } else if (F.paso === 'hecho') {
    const r = Object.assign({ n: 0, añadidos: [], quitados: [], cambiados: [], aMano: [] }, F.resultado), los2 = r.sitios && r.sitios.length > 1;
    cuerpo.innerHTML = `<div class="flujo hecho">
      <div class="sello">${I.check}</div>
      <h1 class="h1">${los2 ? 'Tu cocina está al día' : F.sitio === 'nevera' ? 'Tu nevera está al día' : 'Tu despensa está al día'}</h1>
      <p class="lead">${r.n ? `${r.n} ${r.n === 1 ? 'cosa' : 'cosas'} en ${los2 ? 'la nevera y la despensa' : donde}, ya ${r.n === 1 ? 'dibujada en su balda' : 'dibujadas en sus baldas'}.` : 'La foto ya está guardada: la tienes en «Fotos».'}
        ${r.añadidos.length ? ` Pasa a la lista: <b>${esc(listaNatural(r.añadidos))}</b>.` : ''}
        ${r.quitados.length ? ` Ya no hace falta comprar ${esc(listaNatural(r.quitados.map(minus)))}.` : ''}
        ${r.aMano.length ? ` A la compra: ${esc(listaNatural(r.aMano))}.` : ''}</p>
      <button class="btn menta" data-accion="ver" data-v="${F.sitio}">${I.nevera}Ver ${donde}</button>
      <button class="btn secundario" data-accion="ver" data-v="${los2 ? 'despensa' : 'lista'}">${I.lista}${los2 ? 'Ver la despensa' : 'Ver en lista'}</button>
      <a class="btn fantasma" href="#compra">Ver la compra</a>
    </div>`;
  }
}

/* ---------- La bandeja: lo escaneado y lo dictado, antes de ir a su sitio ---------- */
const guardarBandejaLocal = () => recuerda('bandeja', B.length ? JSON.stringify(B) : null);
const PEGA = { nuevo: 'No lo conozco. Ponle nombre y ya me lo sé.', 'sin-red': 'Ahora no puedo buscarlo. Ponle nombre tú y ya me lo sé.' };
function bandejaHTML() {
  if (!B.length) return '';
  return `<h2 class="h3">${B.length === 1 ? 'Una cosa para guardar' : `${B.length} cosas para guardar`}</h2>
    <div class="con-guardar"><div class="rev-lista">${B.map((b, i) => `<div class="rev${b.estado === 'buscando' ? ' buscando' : b.nombre ? '' : ' duda'}">
      <div class="rev-l1">${dibujoDe(b.nombre || '?', b.nombre ? b.categoria : 'Otros').svg}
        <input class="rev-nombre" data-b="${i}" data-campo="nombre" value="${esc(b.nombre)}" aria-label="Nombre" placeholder="${b.estado === 'buscando' ? 'Buscando…' : '¿Qué es?'}" list="nombresCasa" enterkeyhint="done" autocapitalize="sentences">
        <button class="quitar" data-accion="b-quitar" data-i="${i}" aria-label="Quitar ${esc(b.nombre)}">${I.x}</button></div>
      ${!b.nombre && PEGA[b.estado] ? `<span class="pega">${PEGA[b.estado]}</span>` : ''}
      <div class="rev-l2"><select data-b="${i}" data-campo="sitio" aria-label="Dónde va"><option value="nevera"${b.sitio === 'nevera' ? ' selected' : ''}>Nevera</option><option value="despensa"${b.sitio === 'despensa' ? ' selected' : ''}>Despensa</option></select>
        <select data-b="${i}" data-campo="unidad" aria-label="Unidad">${opciones(UNIDADES, b.unidad)}</select>
        <div class="stepper"><button data-accion="b-paso" data-i="${i}" data-d="-1" aria-label="Uno menos">${I.menos}</button><output>${cant(b.cantidad)}</output><button data-accion="b-paso" data-i="${i}" data-d="1" aria-label="Uno más">${I.mas}</button></div></div>
    </div>`).join('')}</div>
    <button class="btn principal" data-accion="b-guardar"${B.some(b => b.nombre) ? '' : ' disabled'}>${I.check}Guardar en su sitio</button></div>
    <button class="btn fantasma" data-accion="b-vaciar">Vaciar</button>`;
}
function verDictado() {
  const t = $('#dictado');
  if (!t) return;
  F.texto = t.value; F.leido = leerLista(t.value);
  $('#dictadoVe').innerHTML = F.leido.length ? `<ul class="hitems">${F.leido.map(i => `<li>${dibujoDe(i.nombre, i.categoria).svg}<span>${esc(i.nombre)}</span><b>${esc(cantUd(i.cantidad, i.unidad))}</b></li>`).join('')}</ul>
    <button class="btn menta" data-accion="dictado-listo">${I.check}${F.destino === 'compra' ? 'Añadir a la lista' : 'Eso es todo'}</button>` : '';
}
// Algo que ya está en casa: a su sitio y fuera de la compra. Devuelve qué entró y cómo volver atrás.
async function aCasa(b) {
  const vuelve = [];
  // Si ya se tachó en el súper, contaba como en casa: manda lo que se apunta ahora.
  const enCarro = LA.lista('compra').find(c => c.comprado && c.entro && coincide(c.alimento, b.nombre));
  if (enCarro) {
    await sacar(enCarro.entro); await LA.borrar('compra', enCarro.id);
    vuelve.push(async () => LA.crear('compra', Object.assign({}, enCarro, { entro: await meter({ nombre: enCarro.alimento, categoria: enCarro.categoria, cantidad: enCarro.entro.cant, unidad: enCarro.unidad }) })));
  }
  const entro = await meter(b), p = pendienteDe(b.nombre);
  if (p && p.motivo !== 'favorito') { await LA.borrar('compra', p.id); vuelve.push(() => LA.crear('compra', p)); }
  return { entro, vuelve };
}
async function guardarBandeja() {
  const van = B.filter(b => b.nombre.trim()), quedan = B.filter(b => !b.nombre.trim());
  for (const b of van) {
    b.nombre = mayus(b.nombre.trim());
    await aCasa(b);
    if (b.k) {
      const sabe = LA.uno('codigos', b.k), v = { nombre: b.nombre, categoria: b.categoria, unidad: b.unidad, sitio: b.sitio };
      if (!sabe) await LA.crear('codigos', Object.assign({ id: b.k }, v)); else if (Object.keys(v).some(x => sabe[x] !== v[x])) await LA.cambiar('codigos', b.k, v);
    }
  }
  B = quedan; guardarBandejaLocal();
  const r = await revisarFavoritos(), sitios = [...new Set(van.map(b => b.sitio))];
  if (quedan.length) { pintar(true); aviso(`${van.length === 1 ? 'Una guardada' : van.length + ' guardadas'}. Falta poner nombre a lo demás.`); return; }
  Object.assign(F, { paso: 'hecho', sitio: sitios.length === 1 ? sitios[0] : 'nevera', resultado: Object.assign({ n: van.length, sitios }, r) });
  Escaner.apagar(); pintar(true); window.scrollTo(0, 0);
}

/* ---------- El «+»: escribirlo y ya está; o decirlo, una foto o los códigos ---------- */
let cola = Promise.resolve();  // lo escrito y los toques van de uno en uno, aunque se vaya deprisa
const enCola = f => { cola = cola.then(() => intentar(f)); return cola; };
function hojaApuntar(destino) {
  abrirHoja(`<h2 class="h2">¿Qué apuntas?</h2><div class="puertas dos ap-destino" role="group" aria-label="Dónde va" id="apDestino"></div>
    <form class="anadir ap-form" id="formApuntar" autocomplete="off"><input id="inApuntar" placeholder="Leche, 6 huevos…" enterkeyhint="done" autocapitalize="sentences" list="nombresCasa"><button type="submit">Añadir</button></form>
    <div id="apFilas"></div><div id="apOtras"></div>`);
  H = { tipo: 'apuntar', destino, filas: [] };
  pintarApuntar();
}
function pintarApuntar() {
  if (!H || H.tipo !== 'apuntar') return;
  const compra = H.destino === 'compra', otra = (v, icono, t) => `<button data-accion="ap-otra" data-v="${v}">${icono}<span>${t}</span></button>`;
  $('#apDestino').innerHTML = [['casa', 'Hay en casa'], ['compra', 'Falta comprar']].map(([v, t]) => `<button data-accion="ap-destino" data-v="${v}" aria-pressed="${H.destino === v}">${t}</button>`).join('');
  $('#inApuntar').setAttribute('aria-label', compra ? 'Escribe lo que falta comprar' : 'Escribe lo que hay en casa');
  $('#apFilas').innerHTML = H.filas.length ? `<div class="rev-lista">${H.filas.map(filaApuntada).join('')}</div><button class="btn principal" data-accion="ap-listo">${I.check}Listo</button>` : '';
  $('#apOtras').innerHTML = H.filas.length ? '' : `<p class="ap-o">O si lo prefieres</p><div class="ap-otras">${otra('decir', I.micro, 'Decirlo')}${compra ? otra('gastar', I.codigo, 'Código del envase') : otra('foto', I.camara, 'Escanear nevera') + otra('escanear', I.codigo, 'Código de barras')}</div>`;
}
function filaApuntada(f, i) {
  const a = f.entro && LA.uno('alimentos', f.entro.id), cuanto = f.unidad && f.unidad !== 'uds' ? cantUd(f.cantidad, f.unidad) + ' en ' : 'En ', total = a ? Number(a.cantidad) || 0 : 0;
  const txt = f.entro ? `<button class="ap-txt" data-accion="ap-sitio" data-i="${i}" aria-label="${esc(f.nombre)}, en ${laSitio(a && a.sitio)}. Cambiarlo a ${laSitio(a && a.sitio === 'despensa' ? 'nevera' : 'despensa')}"><b>${esc(f.nombre)}</b><span>${esc(cuanto)}<u>${laSitio(a && a.sitio)}</u>${total > f.cantidad ? `, ${cant(total)} en total` : ''}</span></button>`
    : `<div class="ap-txt"><b>${esc(f.nombre)}</b><span>${f.ya ? 'Ya estaba en la lista' : esc(cuanto) + 'la lista'}</span></div>`;
  return `<div class="ap-fila">${dibujoDe(f.nombre, f.categoria).svg}${txt}${f.ya ? '' : `<div class="stepper"><button data-accion="ap-paso" data-i="${i}" data-d="-1" aria-label="${f.cantidad > 1 ? 'Uno menos' : `Quitar ${esc(f.nombre)}`}">${f.cantidad > 1 ? I.menos : I.papelera}</button><output>${cant(f.cantidad)}</output><button data-accion="ap-paso" data-i="${i}" data-d="1" aria-label="Uno más">${I.mas}</button></div>`}</div>`;
}
async function apuntar(texto, h) {
  const xs = leerLista(texto), van = [], arriba = f => { h.filas = h.filas.filter(x => x !== f); if (!van.includes(f)) van.push(f); };  // lo último escrito, arriba y en su orden
  if (!xs.length) xs.push({ nombre: mayus(texto), cantidad: 1, unidad: 'uds', categoria: 'Otros' });
  if (h.destino === 'compra') {
    const { nuevas, ya } = await ponerEnLista(xs);
    for (const p of ya) { const f = van.concat(h.filas).find(x => x.id === p.id); if (f && !f.ya) f.cantidad = p.cantidad; arriba(f || { id: p.id, nombre: p.alimento, categoria: p.categoria, ya: true }); }
    for (const p of nuevas) arriba({ id: p.id, nombre: p.alimento, categoria: p.categoria, cantidad: p.cantidad, unidad: p.unidad });
  } else {
    for (const x of xs) {
      const { entro, vuelve } = await aCasa(x), a = LA.uno('alimentos', entro.id), f = van.concat(h.filas).find(y => y.entro && y.entro.id === entro.id);
      if (f) { f.cantidad = Math.round((f.cantidad + x.cantidad) * 10) / 10; f.entro.cant = f.cantidad; f.vuelve.push(...vuelve); arriba(f); }
      else arriba({ nombre: a.nombre, categoria: a.categoria, cantidad: x.cantidad, unidad: a.unidad, entro, vuelve });
    }
    await revisarFavoritos();
  }
  h.filas = van.concat(h.filas);
  pintarApuntar();
}
async function pasoApuntado(f, h, mas) {
  const n = mas ? (f.cantidad < 1 ? 1 : f.cantidad + 1) : f.cantidad > 1 ? f.cantidad - 1 : 0, a = f.entro && LA.uno('alimentos', f.entro.id);
  if (!h.filas.includes(f)) return;
  if (!n) {  // como si no se hubiera apuntado
    if (f.entro) { await sacar(f.entro); for (const v of f.vuelve) await v(); } else if (LA.uno('compra', f.id)) await LA.borrar('compra', f.id);
    h.filas = h.filas.filter(x => x !== f);
  } else {
    if (a) await LA.cambiar('alimentos', a.id, { cantidad: Math.round((Number(a.cantidad) + n - f.cantidad) * 10) / 10 }); else if (!f.entro && LA.uno('compra', f.id)) await LA.cambiar('compra', f.id, { cantidad: n });
    f.cantidad = n; if (f.entro) f.entro.cant = n;
  }
  if (f.entro) await revisarFavoritos();
  pintarApuntar();
}

/* ---------- La cámara ---------- */
let camaraMal = '';
const textoVisor = t => { $('#visorTxt').innerHTML = t; };
const quePide = () => textoVisor(gastando ? 'Enséñame el código del envase vacío' : 'Pasa los códigos de uno en uno');
async function encenderCamara() {
  if (!conCamara() || hojaAbierta() || document.hidden) return;
  $('#camaraCaja').classList.remove('sin-camara'); camaraMal = ''; quePide();
  try {
    await Escaner.encender($('#video'), alLeerCodigo);
    $('#linterna').hidden = !Escaner.linterna.hay;
  } catch (e) {
    if (!conCamara()) return;
    camaraMal = e.name === 'NotAllowedError' ? 'Neverapp no tiene permiso para usar la cámara.' : 'No encuentro la cámara.';
    $('#camaraCaja').classList.add('sin-camara');
    textoVisor(`${camaraMal}<br><button class="chip" data-accion="camara-otra">Probar otra vez</button><label class="chip" for="inCodigo" role="button">Foto del código</label>`);
  }
}
async function alLeerCodigo(x) {
  if (x.qr) { if (/unirse=/.test(x.qr)) pedirUnirse(x.qr); return; }
  Escaner.pitar(true);
  const m = $('#marco');
  m.classList.add('leido'); setTimeout(() => m.classList.remove('leido'), 420);
  if (gastando) { await gastarCodigo(x.codigo); return; }
  const k = claveCodigo(x.codigo), ya = B.find(b => b.k === k);
  if (ya) { ya.cantidad = Math.floor(ya.cantidad) + 1; guardarBandejaLocal(); repintarBandeja(); textoVisor(`${esc(ya.nombre || 'El mismo')}: ${cant(ya.cantidad)}`); return; }
  const b = { k, codigo: x.codigo, nombre: '', categoria: 'Otros', cantidad: 1, unidad: 'uds', sitio: 'despensa', estado: 'buscando' };
  B.unshift(b); repintarBandeja();
  try {
    const p = await buscarCodigo(b.codigo);
    if (p) Object.assign(b, { nombre: p.nombre, categoria: p.categoria, unidad: p.unidad, sitio: p.sitio || sitioDe(p.nombre, p.categoria), estado: 'listo' }); else b.estado = 'nuevo';
  } catch (e) { b.estado = 'sin-red'; }
  if (!B.includes(b)) return;
  guardarBandejaLocal();
  textoVisor(b.nombre ? esc(b.nombre) : 'Este no lo conozco: ponle nombre abajo');
  repintarBandeja();
}
function repintarBandeja() { if (actual !== 'foto' || F.paso !== 'elegir') return; if (escribiendoEn($('#fotoCuerpo'))) esperaEscribir = true; else pintarFoto(); }
async function gastarCodigo(codigo) {
  textoVisor('Buscando…');
  let p = null;
  try { p = await buscarCodigo(codigo); } catch (e) { /* sin internet: se pregunta */ }
  quePide();
  if (p) { await intentar(() => gastar(p.nombre)); return; }
  hojaGastar(claveCodigo(codigo));
}
function hojaGastar(k) {
  abrirHoja(`<h2 class="h2">¿Qué se ha acabado?</h2>${k ? '<p class="instr">Este código no lo conozco. Dímelo una vez y ya me lo sé.</p>' : ''}
    <form class="linea-form" id="formGastar" autocomplete="off"><input placeholder="Leche entera" aria-label="Qué se ha acabado" list="nombresCasa" enterkeyhint="done" autocapitalize="sentences"><button type="submit">Listo</button></form>`);
  H = { tipo: 'gastar', k };
}

function filaRevision(it, i) {
  return `<div class="rev${it.confianza === 'baja' ? ' duda' : ''}">
    <div class="rev-l1">
      ${dibujoDe(it.nombre || '?', it.categoria).svg}
      <input class="rev-nombre" data-campo="nombre" data-i="${i}" value="${esc(it.nombre)}" aria-label="Nombre" placeholder="¿Qué es?" list="nombresCasa" enterkeyhint="done">
      <button class="quitar" data-accion="f-quitar" data-i="${i}" aria-label="Quitar ${esc(it.nombre)}">${I.x}</button>
    </div>
    ${it.confianza === 'baja' ? `<span class="duda-txt">¿Seguro? ${esc(it.nota || 'No se ve bien')}</span>` : ''}
    <div class="rev-l2">
      <select data-campo="categoria" data-i="${i}" aria-label="Categoría">${CATS.map(c => `<option${c === it.categoria ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select data-campo="unidad" data-i="${i}" aria-label="Unidad">${UNIDADES.map(u => `<option${u === it.unidad ? ' selected' : ''}>${esc(u)}</option>`).join('')}</select>
      <div class="stepper"><button data-accion="f-paso" data-i="${i}" data-d="-1" aria-label="Uno menos">${I.menos}</button><output id="fc${i}">${cant(it.cantidad)}</output><button data-accion="f-paso" data-i="${i}" data-d="1" aria-label="Uno más">${I.mas}</button></div>
    </div>
  </div>`;
}
// Lo que había en la nevera y ya no sale en las fotos
function prepararQuitar() {
  const favs = LA.lista('favoritos');
  F.quitar = LA.lista('alimentos').filter(a => (a.sitio === 'despensa' ? 'despensa' : 'nevera') === F.sitio && !F.items.some(i => i.nombre && coincide(i.nombre, a.nombre)))
    .map(a => ({ id: a.id, nombre: a.nombre, cantidad: a.cantidad, unidad: a.unidad, categoria: a.categoria, fav: favs.some(f => coincide(f.alimento, a.nombre)),
      mantener: !!(F.marcas[a.id] || {}).mantener, compra: !!(F.marcas[a.id] || {}).compra }));
}

/* ---------- Las fotos ---------- */
function reducir(archivo, lado, calidad) {
  return new Promise((bien, mal) => {
    const u = URL.createObjectURL(archivo), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(u); mal(new Error('Eso no parece una foto.')); };
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? bien(b) : mal(new Error('No se ha podido leer la foto.')), 'image/jpeg', calidad);
    };
    img.src = u;
  });
}
async function tomarFotos(input) {
  const archivos = [...(input.files || [])];
  input.value = '';
  if (!archivos.length || !F) return;
  if (F.paso !== 'elegir') F = flujoNuevo(F.sitio, 'foto');
  const caben = archivos.slice(0, Math.max(0, MAX_FOTOS - F.imagenes.length));
  if (caben.length < archivos.length) aviso(`Como mucho ${MAX_FOTOS} fotos cada vez.`);
  for (const a of caben) {
    try {  // la pequeña se guarda; la grande, por si se la quiere mandar a su IA
      const peq = await reducir(a, 1000, 0.68);
      F.imagenes.push({ peq, url: URL.createObjectURL(peq), grande: await reducir(a, 1600, 0.8) });
    } catch (e) { aviso(e.message); }
  }
  prepararHoja();
  pintar(true);
}
/* La IA que lee las fotos: la web no puede saber cuál hay, así que se pregunta una vez.
   'activar' (la del iPhone, sin el atajo aún), 'atajo' (ya puesto), 'otra' (ChatGPT, Gemini…) o 'no'.
   Con el atajo no hay que elegir nada: la app copia la foto, lo abre, él la lee y copia la lista. */
// Todas las fotos en una sola imagen: al portapapeles va una, y tiene que ser PNG.
async function juntarFotos(imgs) {
  const n = imgs.length, col = n === 1 ? 1 : n <= 4 ? 2 : 3, lado = n === 1 ? 1500 : n <= 4 ? 1100 : 850, fotos = [];
  for (const f of imgs) fotos.push(await new Promise((bien, mal) => { const i = new Image(), u = URL.createObjectURL(f.grande); i.onload = () => { URL.revokeObjectURL(u); bien(i); }; i.onerror = () => mal(new Error('No se ha podido leer la foto.')); i.src = u; }));
  const t = fotos.map(i => { const k = Math.min(1, lado / Math.max(i.width, i.height)); return [Math.round(i.width * k), Math.round(i.height * k)]; });
  const w = Math.max(...t.map(x => x[0])), h = Math.max(...t.map(x => x[1])), c = document.createElement('canvas'), g = 12;
  c.width = w * col + g * (col - 1); const filas = Math.ceil(n / col); c.height = h * filas + g * (filas - 1);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  fotos.forEach((f, i) => x.drawImage(f, (i % col) * (w + g) + (w - t[i][0]) / 2, Math.floor(i / col) * (h + g) + (h - t[i][1]) / 2, t[i][0], t[i][1]));
  return new Promise((bien, mal) => c.toBlob(b => b ? bien(b) : mal(new Error('No se ha podido preparar la foto.')), 'image/png'));
}
function prepararHoja() { if (!F.imagenes.length || !['activar', 'atajo'].includes(iaDe())) { F.hoja = null; return; } F.hoja = juntarFotos(F.imagenes); F.hoja.catch(() => {}); }
// Al irse a la otra app, el iPhone puede cerrar esta: se apunta por dónde iba y al volver sigue ahí.
const PENDIENTE = 20 * 60e3;
async function apuntarPendiente() {
  const f = F, imagenes = [];
  if (!f.imagenes.length) return;
  try {
    for (const i of f.imagenes) imagenes.push({ peq: await i.peq.arrayBuffer(), grande: await i.grande.arrayBuffer() });
    if (F === f && f.paso === 'ia') await LA.apuntar('ia', { cuando: Date.now(), sitio: f.sitio, imagenes });
  } catch (e) { /* sin sitio: si se cierra, habrá que repetir la foto */ }
}
const olvidarPendiente = () => { LA.apuntar('ia', null).catch(() => {}); };
async function recuperarPendiente() {
  const p = await LA.apuntado('ia').catch(() => null);
  if (!p) return;
  olvidarPendiente();
  if (Date.now() - p.cuando > PENDIENTE || !(conIA() || iaDe() === 'activar') || !LA.yo()) return;
  F = flujoNuevo(p.sitio, 'foto');
  F.imagenes = p.imagenes.map(i => { const peq = new Blob([i.peq], { type: 'image/jpeg' }); return { peq, url: URL.createObjectURL(peq), grande: new Blob([i.grande], { type: 'image/jpeg' }) }; });
  F.paso = 'ia'; prepararHoja();
  history.replaceState(null, '', '#foto');
  apuntarPendiente();
}
function lanzarAtajo() {
  F.paso = 'ia'; F.aMano = false; pintar(true); window.scrollTo(0, 0);
  if (!F.hoja) prepararHoja();
  let copia;
  try { copia = navigator.clipboard.write([new ClipboardItem({ 'image/png': F.hoja })]); } catch (e) { copia = Promise.reject(e); }
  apuntarPendiente();
  return copia.then(() => abrirFuera('shortcuts://run-shortcut?name=Neverapp&input=clipboard'), () => { aviso('No se ha podido copiar la foto. Toca «Abrir otra vez el atajo».'); });
}
async function mandarFotos() {
  const files = F.imagenes.map((f, i) => new File([f.grande], `nevera-${i + 1}.jpg`, { type: 'image/jpeg' })), text = ENCARGO(F.sitio);
  try { navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* sin portapapeles */ }
  if (!(navigator.canShare && navigator.canShare({ files }))) { aviso('Este navegador no deja mandar fotos. El encargo está copiado: pégalo en tu IA y añade la foto.'); return; }
  apuntarPendiente();
  try { await navigator.share({ files, text }); } catch (e) { if (e.name !== 'AbortError') aviso('No se ha podido mandar.'); }
}
const IAS = { activar: ['La del iPhone', 'Apple Intelligence: iPhone 15 Pro o más nuevo'], otra: ['ChatGPT, Gemini, Claude…', 'La app de IA que ya uses en el móvil'], no: ['No tengo ninguna', 'La foto se guarda y lo apuntas tú'] };
const opcionesIA = () => `<div class="opciones">${Object.entries(IAS).filter(([v]) => v !== 'activar' || ES_IOS).map(([v, [t, s]]) => `<button class="opcion" data-accion="ia-elegir" data-v="${v}" aria-pressed="${(iaDe() === 'atajo' ? 'activar' : iaDe()) === v}"><b>${t}</b><small>${s}</small></button>`).join('')}</div>`;
// El atajo, en su enlace de iCloud, para añadirlo de un toque. Lleva dentro el mismo encargo que ENCARGO(): si cambia uno, cambiar el otro.
const ATAJO = 'https://www.icloud.com/shortcuts/3bafaf8c130d4d72a0ad369e2937b370';
const abrirFuera = url => { const a = document.createElement('a'); a.href = url; document.body.appendChild(a); a.click(); a.remove(); };
const iaDe = () => recuerda('ia') || 'preguntar', conIA = () => ['atajo', 'otra'].includes(iaDe());
const ponerIA = v => { recuerda('ia', v); F.aMano = false; prepararHoja(); pintar(true); window.scrollTo(0, 0); };
const ENCARGO = s => `Apunta los alimentos que se ven en ${s === 'despensa' ? 'esta foto de mi despensa' : s ? 'esta foto de mi nevera' : 'esta imagen de mi nevera o mi despensa (puede llevar varias fotos juntas)'}. Lee las etiquetas para saber qué es cada cosa. Uno por línea: cuántos hay, el envase y un nombre corto y concreto, sin marca, así:\n3 latas de maíz\n1 tarro de miel\n4 peras\nSi hay varios iguales, ponlos en una sola línea con el total. Los huevos y la fruta, cuéntalos por unidades. Si algo sale en varias fotos, cuéntalo una vez. Si no sabes qué es algo, no lo pongas. No copies las cantidades del ejemplo. No escribas nada más que la lista.`;
function leerRespuesta(t) {
  // Si no ha copiado la respuesta, en el portapapeles sigue el encargo, que lleva alimentos de ejemplo.
  if (/No escribas nada más que la lista/.test(t)) { aviso('Eso es lo que le pediste. Copia su respuesta y vuelve.'); return; }
  const x = leerLista(t);
  if (!x.length) { aviso('Ahí no veo alimentos. Copia la lista que te ha dado.'); return; }
  // La IA repite a veces la misma cosa: dos salsas picantes en dos líneas son dos salsas picantes.
  const juntas = [];
  for (const i of x) { const ya = juntas.find(j => plano(j.nombre).replace(/s$/, '') === plano(i.nombre).replace(/s$/, '') && j.unidad === i.unidad); if (ya) ya.cantidad = Math.min(99, ya.cantidad + i.cantidad); else juntas.push(i); }
  F.items = juntas.map(i => ({ nombre: i.nombre, categoria: i.categoria, cantidad: i.cantidad, unidad: i.unidad, confianza: 'alta', nota: '' })); F.paso = 'revisar'; olvidarPendiente(); pintar(true); window.scrollTo(0, 0);
}
async function guardarFotos(sitio, items, fecha) {
  const imagenes = [];
  for (const f of F.imagenes) imagenes.push({ f: await LA.guardarFoto(await f.peq.arrayBuffer()) });
  const foto = await LA.crear('fotos', { fecha, sitio, imagenes, items: items.map(i => ({ nombre: i.nombre, categoria: i.categoria, cantidad: i.cantidad, unidad: i.unidad })) });
  for (const viejo of repasosDe(sitio).slice(5)) await LA.borrar('fotos', viejo.id);  // solo los 5 últimos de cada sitio
  return foto;
}

/* ---------- Guardar lo revisado: las fotos mandan en todo el sitio ---------- */
async function guardarRevision() {
  const btn = $('#btnGuardarRev');
  if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
  prepararQuitar();
  const sitio = F.sitio, ahora = ahoraLocal();
  const items = F.items.map(i => Object.assign({}, i, { nombre: String(i.nombre).trim() })).filter(i => i.nombre && i.cantidad > 0);
  try {
    const foto = await guardarFotos(sitio, items, ahora);
    const antes = LA.lista('alimentos').filter(a => (a.sitio === 'despensa' ? 'despensa' : 'nevera') === sitio), usados = new Set();
    for (const it of items) {
      const prev = antes.find(a => !usados.has(a.id) && coincide(a.nombre, it.nombre));
      const datos = { nombre: it.nombre, categoria: it.categoria, cantidad: it.cantidad, unidad: it.unidad, sitio, foto: foto.id, visto: ahora };
      if (prev) { usados.add(prev.id); await LA.cambiar('alimentos', prev.id, datos); }
      else await LA.crear('alimentos', Object.assign({ caducidad: '' }, datos));
    }
    const aMano = [];
    for (const q of F.quitar) {
      if (q.mantener) continue;
      await LA.borrar('alimentos', q.id);
      if (q.compra && !q.fav && !pendienteDe(q.nombre)) {
        await LA.crear('compra', { alimento: q.nombre, cantidad: 1, unidad: q.unidad || 'uds', categoria: q.categoria, motivo: 'acabado',
          detalle: `Se acabó en ${laSitio(sitio)}`, comprado: false });
        aMano.push(q.nombre);
      }
    }
    const r = await revisarFavoritos();
    F.resultado = Object.assign({ n: items.length, aMano }, r);
    F.paso = 'hecho';
    pintar(true);
    window.scrollTo(0, 0);
  } catch (e) {
    aviso('No se ha podido guardar: ' + (e.message || 'inténtalo otra vez'));
    if (btn) { btn.disabled = false; btn.innerHTML = `${I.check}Guardar`; }
  }
}

/* =====================================================================
   Hojas: un alimento, una cosa de la lista, un favorito, el imán, quién eres
   ===================================================================== */
const opciones = (lista, sel) => lista.map(x => `<option${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
const pasito = (campo, valor, min, medio, etiqueta) => `<div class="stepper" role="group" aria-label="${etiqueta || campo}">
  <button data-accion="h-paso" data-campo="${campo}" data-d="-1" data-min="${min}" data-medio="${medio ? 1 : 0}" aria-label="Menos">${I.menos}</button>
  <output id="h-${campo}">${cant(valor)}</output>
  <button data-accion="h-paso" data-campo="${campo}" data-d="1" data-min="${min}" data-medio="${medio ? 1 : 0}" aria-label="Más">${I.mas}</button></div>`;

function hojaAlimento(id) {
  const a = LA.uno('alimentos', id);
  if (!a) return;
  const fav = favDe(a.nombre);
  H = { tipo: 'alimento', id, cantidad: a.cantidad, fav: !!fav, minimo: fav ? fav.minimo : Math.max(1, Math.ceil(a.cantidad)) };
  abrirHoja(`<div class="hoja-cab">${dibujoDe(a.nombre, a.categoria).svg}<div>
      <p class="paso-num">${sitioTxt(a.sitio)} · ${esc(catDe(a.categoria, a.nombre))}</p>
      <h2 class="h2">${esc(a.nombre)}</h2>
      <p class="instr">${a.foto ? `Visto en las fotos ${esc(deCuando(a.visto))}` : `Apuntado ${esc(deCuando(a.visto))}`}${a.actualizado && a.por ? ` · último cambio de ${esc(nombreDe(a.por))}` : ''}</p></div></div>
    <label class="campo"><span>Nombre</span><input id="haNombre" value="${esc(a.nombre)}"></label>
    <div class="campo-fila"><span>Cantidad</span>${pasito('cantidad', a.cantidad, 0.5, true, 'Cantidad')}<select id="haUnidad" aria-label="Unidad">${opciones(UNIDADES, a.unidad)}</select></div>
    <label class="campo"><span>Dónde está</span><select id="haSitio"><option value="nevera"${a.sitio !== 'despensa' ? ' selected' : ''}>Nevera</option><option value="despensa"${a.sitio === 'despensa' ? ' selected' : ''}>Despensa</option></select></label>
    <label class="campo"><span>Categoría</span><select id="haCat">${opciones(CATS, catDe(a.categoria, a.nombre))}</select></label>
    <label class="campo"><span>Caducidad (si quieres apuntarla)</span><input type="date" id="haCad" value="${esc(a.caducidad || '')}"></label>
    <div class="fav-toggle${H.fav ? ' on' : ''}" id="haFav">
      <button class="estrella" data-accion="ha-fav" aria-pressed="${H.fav}">${I.estrella}<span>Favorito</span></button>
      <div class="fav-min"${H.fav ? '' : ' hidden'}><span>Mínimo</span>${pasito('minimo', H.minimo, 1, false, 'Mínimo')}</div>
    </div>
    <p class="instr">Si es favorito y queda menos del mínimo, pasa solo a la lista.</p>
    <div class="hoja-acciones">
      <button class="btn principal" data-accion="ha-guardar">Guardar</button>
      <button class="btn secundario" data-accion="ha-acabado">Se ha acabado</button>
      <button class="btn fantasma" data-accion="ha-compra">${I.mas}Añadir a la compra</button>
    </div>`);
}

function hojaCompra(id) {
  const c = LA.uno('compra', id);
  if (!c) return;
  abrirHoja(`<div class="hoja-cab">${dibujoDe(c.alimento, catDe(c.categoria, c.alimento)).svg}<div>
      <p class="paso-num">${c.comprado ? 'En el carro' : c.motivo === 'favorito' ? 'Favorito' : 'En la lista'}</p>
      <h2 class="h2">${esc(c.alimento)}</h2></div></div>
    <p class="instr porque">${porque(c)}</p>
    <label class="campo"><span>Nombre</span><input id="hcNombre" value="${esc(c.alimento)}"></label>
    <div class="campo-fila"><span>Cantidad</span>${pasito('cantidad', c.cantidad, 0.5, true, 'Cantidad')}<select id="hcUnidad" aria-label="Unidad">${opciones(UNIDADES, c.unidad || 'uds')}</select></div>
    <div class="hoja-acciones">
      <button class="btn principal" data-accion="hc-guardar">Guardar</button>
      <button class="btn peligro" data-accion="hc-borrar">Quitar de la lista</button>
    </div>`);
  H = { tipo: 'compra', id, cantidad: c.cantidad };
}
function hojaFavorito(id) {
  const f = LA.uno('favoritos', id);
  if (!f) return;
  const tengo = tengoDe(f.alimento);
  abrirHoja(`<p class="paso-num">Favorito</p>
    <h2 class="h2">${esc(f.alimento)}</h2>
    <p class="instr">Ahora tienes ${cant(tengo)}. ${tengo < f.minimo ? 'Está en la lista de la compra.' : 'No hace falta comprar.'}</p>
    <label class="campo"><span>Nombre</span><input id="hfNombre" value="${esc(f.alimento)}" list="nombresCasa"></label>
    <div class="campo-fila"><span>Mínimo</span>${pasito('minimo', f.minimo, 1, false, 'Mínimo')}<select id="hfUnidad" aria-label="Unidad">${opciones(UNIDADES, f.unidad || 'uds')}</select></div>
    <label class="campo"><span>Marca que prefieres (opcional)</span><input id="hfMarca" value="${esc(f.marca || '')}" placeholder="La de siempre"></label>
    <div class="hoja-acciones">
      <button class="btn principal" data-accion="hf-guardar">Guardar</button>
      <button class="btn peligro" data-accion="hf-borrar">Ya no es favorito</button>
    </div>`);
  H = { tipo: 'favorito', id, minimo: f.minimo };
}

function hojaIman() {
  const casa = LA.uno('casa', 'casa') || {};
  abrirHoja(`<p class="paso-num">El imán de la nevera</p>
    <h2 class="h2">Una nota para toda la casa</h2>
    ${casa.nota ? `<p class="instr">La última la dejó ${esc(nombreDe(casa.nota_por))} ${esc(cuando(casa.nota_cuando))}.</p>` : ''}
    <label class="campo"><span>Nota</span><textarea id="imanTxt" maxlength="120" placeholder="Este finde viene la abuela…">${esc(casa.nota || '')}</textarea></label>
    <div class="hoja-acciones">
      <button class="btn principal" data-accion="iman-guardar">Pegarla en la nevera</button>
      ${casa.nota ? '<button class="btn fantasma" data-accion="iman-quitar">Quitar la nota</button>' : ''}
    </div>`);
}

function hojaFotosGrandes() {
  abrirHoja(`<div class="hfotos">${F.imagenes.map(im => `<i style="${fondoFoto(im)}"></i>`).join('')}</div>
    <button class="btn secundario" data-accion="cerrar-hoja">Volver a la revisión</button>`);
}

/* =====================================================================
   Tu casa: quién la usa, invitar, la copia y empezar de cero
   ===================================================================== */
function pintarCasa() {
  const yo = LA.yo(), gente = LA.casa ? LA.lista('equipo') : yo ? [yo] : [], ultima = recuerda('copia');
  $('#casaCuerpo').innerHTML = `<div class="pag-cab">
      <p class="fecha">Tu casa</p>
      <h1 class="titulo-p">Quién y cómo</h1>
      <p class="sub">${LA.casa ? 'La lista y la nevera se comparten con todos los móviles de casa.' : 'Lo que apuntas se queda en este móvil. Si quieres, compártelo con los de casa.'}</p>
    </div>
    ${!INSTALADA && ES_IOS ? `<section class="bloque"><h2 class="h3">Ponla en tu pantalla de inicio</h2>${pasosInstalar()}</section>` : ''}
    <section class="bloque">
      <h2 class="h3">${LA.casa ? 'Quién hay en casa' : 'Quién eres'}</h2>
      <div class="personas">${gente.map(p => `<div class="persona${yo && yo.id === p.id ? ' sel' : ''}">${avatar(p)}<span><b>${esc(p.nombre)}</b></span>${yo && yo.id === p.id ? '<em>Eres tú</em>' : ''}</div>`).join('')}</div>
      <form class="linea-form" id="formNombre" autocomplete="off"><input placeholder="Cambiar mi nombre" aria-label="Cambiar mi nombre" maxlength="24" enterkeyhint="done"><button type="submit">Cambiar</button></form>
    </section>
    <section class="bloque">
      <h2 class="h3">Una nevera para todos</h2>
      ${LA.casa ? `<p class="instr">${LA.red === 'sin-red' ? 'Sin conexión. Lo que apuntes se manda solo al volver.' : LA.red === 'mirando' ? 'Poniéndose al día…' : 'Al día con los demás móviles.'}</p>
          <button class="btn menta" data-accion="invitar">Invitar a alguien</button><button class="btn fantasma" data-accion="dejar">Dejar de compartir</button>`
        : `<p class="instr">Cada uno en su móvil, sin crear cuentas. Lo que cambie uno lo ven todos.</p>
          <button class="btn menta" data-accion="invitar">Invitar a alguien</button><button class="btn secundario" data-accion="me-invitan">Me han invitado</button>`}
    </section>
    ${LA.casa ? `<section class="bloque" id="avisosCaja"><h2 class="h3">Avisos</h2>${avisosHTML()}</section>` : ''}
    <section class="bloque">
      <h2 class="h3">La IA de tus fotos</h2>
      <p class="instr">${{ preguntar: 'Saca la lista de una foto. Aún no has elegido cuál usas.', activar: 'La del iPhone. Falta poner su atajo.', atajo: 'La del iPhone, con el atajo Neverapp.', otra: 'La app de IA que tengas en el móvil.', no: 'Ninguna: las fotos solo se guardan.' }[iaDe()]}</p>
      <button class="btn secundario" data-accion="ia-hoja">${iaDe() === 'preguntar' ? 'Elegir' : 'Cambiar'}</button>
    </section>
    <section class="bloque">
      <h2 class="h3">Una copia, por si acaso</h2>
      <p class="instr">Si borras el icono de Neverapp, se borra lo apuntado. ${ultima ? `Última copia: ${esc(cuando(ultima))}.` : 'Todavía no has guardado ninguna.'}</p>
      <button class="btn secundario" data-accion="copia">Guardar una copia</button><label class="btn fantasma" for="inCopia" role="button">Recuperar una copia</label>
    </section>
    <section class="bloque">
      <h2 class="h3">Empezar de cero</h2>
      <p class="instr">Borra la nevera, la lista y las fotos de este móvil.</p>
      <button class="btn peligro" data-accion="reiniciar">Empezar de cero</button>
    </section>
    <div class="pie-casa"><p>Si compartes la nevera, viaja cifrada, también los avisos: solo pueden abrirla los móviles de tu casa.</p>
      <p>Al pasar un código de barras se pregunta por su número a <a href="https://es.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, una base de datos libre (licencia ODbL).</p><p>Hecha por ASCENSION Group. <a href="privacidad.html">Privacidad y aviso</a></p><p>Neverapp ${VERSION}</p></div>`;
}
const enlaceInvitar = s => location.origin + location.pathname.replace(/index\.html$/, '') + '#unirse=' + s;
const llaveDe = t => (/(?:unirse=)?([\w-]{22})\s*$/.exec(String(t || '').trim()) || [])[1] || '';
async function hojaInvitar() {
  abrirHoja('<h2 class="h2">Preparando la invitación…</h2>'); H = { tipo: 'invitar' };
  try {
    const url = enlaceInvitar(await LA.invitar()), q = qrcode(0, 'M');
    if (!H || H.tipo !== 'invitar') return;
    q.addData(url); q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    H.url = url;
    $('#hojaCuerpo').innerHTML = `<p class="paso-num">Tu casa</p><h2 class="h2">Invita a los de casa</h2><p class="instr">Quien la tenga podrá ver y cambiar vuestra nevera. Mándala solo a gente de casa.</p>
      <div class="qr"><svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Código de la invitación"><path fill="#15303D" d="${d}"/></svg></div><p class="letra-peq">Si está contigo: que abra Neverapp y toque «Me han invitado».</p>
      <button class="btn principal" data-accion="mandar-invitacion">${I.compartir}Mandar la invitación</button>`;
    pintarPronto();
  } catch (e) { if (H && H.tipo === 'invitar') $('#hojaCuerpo').innerHTML = `<h2 class="h2">No se ha podido preparar</h2><p class="instr">${esc(mayus(e.message || 'Prueba otra vez.'))}</p><button class="btn principal" data-accion="invitar">Probar otra vez</button>`; }
}
function hojaMeInvitan() {
  abrirHoja(`<p class="paso-num">Me han invitado</p><h2 class="h2">Entrar en la nevera de casa</h2><p class="instr">Apunta al código del otro móvil. Está en Tu casa, «Invitar a alguien».</p>
    <div class="visor camara"><video id="videoQr" playsinline muted autoplay></video></div>
    <button class="btn secundario" data-accion="pegar-invitacion">Me la han mandado: pegarla</button><div id="pegarCaja"></div>${LA.yo() ? '' : '<button class="btn fantasma" data-accion="volver-nombre">Volver</button>'}`);
  $('#hoja').classList.toggle('fija', !LA.yo()); H = { tipo: 'qr' };
  Escaner.encender($('#videoQr'), x => { if (x.qr && llaveDe(x.qr)) { Escaner.pitar(true); pedirUnirse(x.qr); } }).catch(() => { const v = $('#videoQr'); if (v) v.parentNode.hidden = true; });
}
function pedirUnirse(texto) {
  const s = llaveDe(texto);
  if (!s) { aviso('Eso no es una invitación de Neverapp.'); return; }
  Escaner.apagar();
  if (LA.casa && LA.casa.llave === s) { aviso('Ya estás en esta casa.'); cerrarHoja(); return; }
  if (!LA.yo()) { invitacion = s; bienvenida(); return; }
  if (!LA.lista('alimentos').length && !LA.lista('compra').length) { unirse(s, false); return; }
  const n = LA.lista('alimentos').length;
  abrirHoja(`<h2 class="h2">¿Qué hago con lo que ya tienes?</h2><p class="instr">Tienes ${n} ${n === 1 ? 'cosa apuntada' : 'cosas apuntadas'} en este móvil.</p><div class="hoja-acciones"><button class="btn principal" data-accion="unir-juntar">Juntarlo con lo de casa</button><button class="btn secundario" data-accion="unir-solo">Quedarme solo con lo de casa</button></div>`);
  H = { tipo: 'unirse', s };
}
async function unirse(s, juntar) {
  aviso('Trayendo la nevera de casa…');
  const bien = await intentar(async () => { await LA.unirse(s, juntar); return true; });
  if (!bien) return;
  invitacion = ''; limpiarDireccion();
  if (hojaAbierta()) cerrarHoja();
  await quitarRepetidos();
  if (location.hash === '#inicio') pintar(true); else location.hash = '#inicio';
  const otros = LA.lista('equipo').filter(p => p.id !== (LA.yo() || {}).id).map(p => p.nombre);
  aviso(otros.length ? `Ya compartes nevera con ${listaNatural(otros)}.` : 'Ya estás en la nevera de casa.');
}
const limpiarDireccion = () => { if (/unirse=/.test(location.hash)) history.replaceState(null, '', location.pathname + '#inicio'); };

/* ---------- La primera vez: ponerla en el móvil y quién eres ---------- */
const pasosInstalar = () => `<ol class="pasos"><li><b>Toca ${I.compartir} en Safari</b><p class="instr">Si no lo ves, está dentro de los tres puntos.</p></li><li><b>«Añadir a pantalla de inicio» ${I.alInicio}</b><p class="instr">A veces está en «Ver más».</p></li><li><b>Ábrela desde su icono</b></li></ol>`;
function bienvenida(paso) {
  paso = paso || (ES_IOS && !INSTALADA && !recuerda('aqui') ? 'instalar' : 'nombre');
  abrirHoja(paso === 'instalar' ? `<p class="paso-num">Neverapp</p><h2 class="h2">${invitacion ? 'Te han invitado a una nevera' : 'Primero, a tu pantalla de inicio'}</h2>${pasosInstalar()}
      ${invitacion ? `<button class="btn principal" data-accion="copiar-invitacion" style="margin-top:18px">Copiar la invitación</button><p class="instr">Al abrirla desde su icono, toca «Me han invitado» y pégala.</p>` : ''}
      <button class="btn fantasma" data-accion="aqui">Usarla sin instalar</button>`
    : `<p class="paso-num">Neverapp</p><h2 class="h2">${invitacion ? 'Te han invitado a una nevera' : '¿Quién eres?'}</h2>
      <p class="instr">Así la casa sabe quién añade y quién tacha cada cosa.</p>
      <form class="linea-form" id="formEntrar" autocomplete="off"><input placeholder="Tu nombre" aria-label="Tu nombre" maxlength="24" enterkeyhint="go" autocapitalize="words"><button type="submit">Entrar</button></form>
      ${invitacion ? '' : `<button class="btn secundario" data-accion="me-invitan" style="margin-top:18px">Me han invitado</button><label class="btn fantasma" for="inCopia" role="button">Tengo una copia</label>`}`);
  $('#hoja').classList.add('fija'); H = { tipo: 'bienvenida' };
}

/* =====================================================================
   Qué hace cada botón
   ===================================================================== */
async function intentar(fn) { try { return await fn(); } catch (e) { aviso('No se ha podido guardar: ' + (e.message || 'inténtalo otra vez')); } }

const ACCIONES = {
  'cerrar-hoja': () => { if (!$('#hoja').classList.contains('fija')) cerrarHoja(); },
  'ir-casa': () => { location.hash = '#casa'; },
  vista: b => { cambiarVista(b.dataset.v); pintarInicio(); },
  ver: b => { cambiarVista(b.dataset.v); if (location.hash === '#inicio') pintar(true); else location.hash = '#inicio'; },
  cosa: b => hojaAlimento(b.dataset.id),
  zona: b => { const z = b.dataset.z; if (abiertas.has(z)) abiertas.delete(z); else abiertas.add(z); pintarInicio(); },
  'cat-toggle': b => { const c = b.dataset.c; if (catsAbiertas.has(c)) catsAbiertas.delete(c); else catsAbiertas.add(c); pintarInicio(); },
  'cats-todas': () => {
    const hay = [...new Set(LA.lista('alimentos').map(a => catDe(a.categoria, a.nombre)))];
    if (hay.every(c => catsAbiertas.has(c))) catsAbiertas.clear(); else hay.forEach(c => catsAbiertas.add(c));
    pintarInicio();
  },
  hist: b => hojaHistorial(b.dataset.id),
  'foto-sitio': b => irAFoto(b.dataset.sitio),
  disparo: () => hojaApuntar(actual === 'compra' ? 'compra' : 'casa'),
  'ap-destino': b => { H.destino = b.dataset.v; pintarApuntar(); },
  'ap-otra': b => { const v = b.dataset.v, destino = H.destino; Escaner.prepararSonido(); irAFoto(null, v === 'gastar' ? 'escanear' : v, { destino, gastar: v === 'gastar' }); },
  'ap-paso': b => { const h = H, f = h.filas[Number(b.dataset.i)]; return enCola(() => pasoApuntado(f, h, Number(b.dataset.d) > 0)); },
  'ap-sitio': b => { const f = H.filas[Number(b.dataset.i)]; return enCola(async () => {
    const a = LA.uno('alimentos', f.entro.id);
    if (!a) return;
    await sacar(f.entro); f.entro = await meter({ nombre: f.nombre, categoria: f.categoria, cantidad: f.cantidad, unidad: f.unidad, sitio: a.sitio === 'despensa' ? 'nevera' : 'despensa' });
    pintarApuntar();
  }); },
  'ap-listo': async () => { const h = H, t = $('#inApuntar').value.trim(); if (t) await enCola(() => apuntar(t, h)); cerrarHoja(); },
  iman: () => hojaIman(),
  'iman-guardar': () => intentar(async () => {
    const nota = $('#imanTxt').value.trim();
    await ponerCasa({ nota, nota_por: (LA.yo() || {}).id || '', nota_cuando: ahoraLocal() });
    cerrarHoja(); aviso(nota ? 'Nota pegada en la nevera.' : 'Nota quitada.');
  }),
  'iman-quitar': () => intentar(async () => { await ponerCasa({ nota: '' }); cerrarHoja(); aviso('Nota quitada.'); }),

  /* La compra */
  tachar: b => intentar(async () => {
    const c = LA.uno('compra', b.dataset.id);
    if (!c) return;
    if (!c.comprado) {
      const entro = await meter({ nombre: c.alimento, categoria: c.categoria, cantidad: c.cantidad, unidad: c.unidad });
      await LA.cambiar('compra', c.id, { comprado: true, compradoPor: (LA.yo() || {}).id || '', compradoEn: ahoraLocal(), entro });
      aviso(`${c.alimento}, al carro. Ya cuenta como en casa.`);
    } else {
      await sacar(c.entro);
      await LA.cambiar('compra', c.id, { comprado: false, compradoPor: '', compradoEn: '', entro: null });
    }
    await revisarFavoritos();
  }),
  'item-compra': b => hojaCompra(b.dataset.id),
  sugerencia: b => anadirALista(b.dataset.n),
  'compra-hecha': b => { b.disabled = true; return intentar(async () => {
    const hechos = LA.lista('compra').filter(c => c.comprado), quedan = LA.lista('compra').filter(c => !c.comprado).length, n = hechos.length;
    if (!n) return;
    for (const c of hechos) await LA.borrar('compra', c.id);
    await avisarCompra(hechos.map(c => c.alimento), quedan);
    const saben = quienesReciben();
    aviso(`Compra hecha: ${n} ${n === 1 ? 'cosa' : 'cosas'}.${saben.length ? ` Se lo digo a ${listaNatural(saben)}.` : ''}`);
  }); },
  copiar: () => copiarLista(),
  /* Un alimento de casa */
  'ha-fav': () => {
    H.fav = !H.fav;
    const caja = $('#haFav');
    caja.classList.toggle('on', H.fav);
    $('.estrella', caja).setAttribute('aria-pressed', H.fav);
    $('.fav-min', caja).hidden = !H.fav;
  },
  'ha-guardar': () => intentar(async () => {
    const a = LA.uno('alimentos', H.id);
    if (!a) return cerrarHoja();
    const nombre = $('#haNombre').value.trim() || a.nombre, unidad = $('#haUnidad').value;
    await LA.cambiar('alimentos', a.id, { nombre, cantidad: H.cantidad, unidad, sitio: $('#haSitio').value, categoria: $('#haCat').value, caducidad: $('#haCad').value });
    const fav = favDe(a.nombre) || favDe(nombre);
    if (H.fav && !fav) await LA.crear('favoritos', { alimento: nombre, minimo: H.minimo, unidad, marca: '' });
    else if (H.fav && fav && fav.minimo !== H.minimo) await LA.cambiar('favoritos', fav.id, { minimo: H.minimo });
    else if (!H.fav && fav) await LA.borrar('favoritos', fav.id);
    const r = await revisarFavoritos();
    cerrarHoja(); aviso(mensajeFav(r) || `${nombre}: guardado.`);
  }),
  'ha-acabado': () => intentar(async () => {
    const a = LA.uno('alimentos', H.id);
    if (!a) return cerrarHoja();
    await LA.borrar('alimentos', a.id);
    await revisarFavoritos();
    cerrarHoja();
    if (favDe(a.nombre) || pendienteDe(a.nombre)) aviso(`Se ha acabado ${minus(a.nombre)}${pendienteDe(a.nombre) ? ': ya está en la lista' : ''}.`);
    else avisoBoton(`${a.nombre}, fuera de ${laSitio(a.sitio)}.`, 'A la compra', () => anadirALista(a.nombre, a));
  }),
  'ha-compra': () => intentar(async () => { const a = LA.uno('alimentos', H.id); if (a) { cerrarHoja(); await anadirALista(a.nombre, a); } }),

  /* Favoritos */
  'fav-paso': b => intentar(async () => {
    const f = LA.uno('favoritos', b.dataset.id);
    if (!f) return;
    const minimo = Math.max(1, f.minimo + Number(b.dataset.d));
    if (minimo === f.minimo) return;
    await LA.cambiar('favoritos', f.id, { minimo });
    const m = mensajeFav(await revisarFavoritos()); if (m) aviso(m);
  }),
  'fav-hoja': b => hojaFavorito(b.dataset.id),
  'fav-sugerida': b => anadirFavorito(b.dataset.n),
  'hf-guardar': () => intentar(async () => {
    const f = LA.uno('favoritos', H.id);
    if (!f) return cerrarHoja();
    await LA.cambiar('favoritos', f.id, { alimento: $('#hfNombre').value.trim() || f.alimento, minimo: H.minimo, unidad: $('#hfUnidad').value, marca: $('#hfMarca').value.trim() });
    const r = await revisarFavoritos();
    cerrarHoja(); aviso(mensajeFav(r) || 'Favorito guardado.');
  }),
  'hf-borrar': () => intentar(async () => {
    const f = LA.uno('favoritos', H.id);
    await LA.borrar('favoritos', H.id);
    await revisarFavoritos();
    cerrarHoja(); aviso(`${f ? f.alimento : 'Eso'} ya no es favorito.`);
  }),

  /* Hojas: pasito arriba y abajo */
  'h-paso': b => {
    if (!H) return;
    const campo = b.dataset.campo, d = Number(b.dataset.d), min = Number(b.dataset.min), medio = b.dataset.medio === '1';
    let v = Number(H[campo]) || min;
    if (d > 0) v = v < 1 ? 1 : v + 1;
    else v = v > 1 ? v - 1 : medio ? 0.5 : min;
    H[campo] = Math.max(min, v);
    $('#h-' + campo).textContent = cant(H[campo]);
  },

  /* Las fotos */
  'f-sitio': b => { F.sitio = b.dataset.v; pintar(true); },
  'f-quitar-foto': b => { F.imagenes.splice(Number(b.dataset.i), 1); prepararHoja(); pintar(true); },
  'f-paso': b => {
    const it = F.items[Number(b.dataset.i)];
    if (!it) return;
    it.cantidad = Number(b.dataset.d) > 0 ? (it.cantidad < 1 ? 1 : it.cantidad + 1) : (it.cantidad > 1 ? it.cantidad - 1 : 0.5);
    $('#fc' + b.dataset.i).textContent = cant(it.cantidad);
  },
  'f-quitar': b => { F.items.splice(Number(b.dataset.i), 1); pintar(true); },
  'f-anadir': () => {
    F.items.push({ nombre: '', categoria: F.sitio === 'despensa' ? 'Conservas y botes' : 'Otros', cantidad: 1, unidad: 'uds', confianza: 'alta', nota: '' });
    pintar(true);
    const ins = document.querySelectorAll('.rev-nombre');
    if (ins.length) ins[ins.length - 1].focus();
  },
  'f-mantener': b => { const m = F.marcas[b.dataset.id] = F.marcas[b.dataset.id] || {}; m.mantener = !m.mantener; pintar(true); },
  'f-acompra': b => { const m = F.marcas[b.dataset.id] = F.marcas[b.dataset.id] || {}; m.compra = !m.compra; pintar(true); },
  'f-guardar': () => guardarRevision(),
  'f-descartar': () => { F = flujoNuevo(F.sitio, 'foto'); pintar(true); },
  'f-ampliar': () => hojaFotosGrandes(),

  'hc-guardar': () => intentar(async () => { const c = LA.uno('compra', H.id); if (c) await LA.cambiar('compra', H.id, { cantidad: H.cantidad, unidad: $('#hcUnidad').value, alimento: $('#hcNombre').value.trim() || c.alimento }); cerrarHoja(); aviso('Guardado.'); }),
  'hc-borrar': () => { const id = H.id, c = LA.uno('compra', id); cerrarHoja(); if (c) quitarConDeshacer('compra', id, null, `${c.alimento}, fuera de la lista.`); },
  'mandar-lista': async () => { if (!LA.lista('compra').some(c => !c.comprado)) { aviso('La lista está vacía.'); return; } if (!navigator.share) { copiarLista(); return; } try { await navigator.share({ text: textoLista() }); } catch (e) { if (e.name !== 'AbortError') copiarLista(); } },
  'repaso-borrar': b => intentar(async () => { await LA.borrar('fotos', b.dataset.id); cerrarHoja(); aviso('Fotos borradas.'); }),

  /* Escanear y decirlo */
  'f-modo': b => { F.modo = b.dataset.v; F.destino = 'casa'; gastando = false; Escaner.prepararSonido(); if (!conCamara()) Escaner.apagar(); pintar(true); encenderCamara(); },
  'f-gastando': () => { gastando = !gastando; pintar(true); window.scrollTo(0, 0); if (!camaraMal) quePide(); },
  'gastar-nombre': () => hojaGastar(''),
  'camara-otra': () => encenderCamara(),
  linterna: async b => { const si = b.getAttribute('aria-pressed') !== 'true'; await Escaner.linterna.poner(si); b.setAttribute('aria-pressed', si); },
  'b-quitar': b => { B.splice(Number(b.dataset.i), 1); guardarBandejaLocal(); pintar(true); },
  'b-paso': b => { const x = B[Number(b.dataset.i)]; if (!x) return; x.cantidad = Number(b.dataset.d) > 0 ? (x.cantidad < 1 ? 1 : x.cantidad + 1) : (x.cantidad > 1 ? x.cantidad - 1 : 0.5); b.parentNode.querySelector('output').textContent = cant(x.cantidad); guardarBandejaLocal(); },
  'b-guardar': b => { b.disabled = true; return intentar(guardarBandeja); },
  'b-vaciar': () => { const antes = B; B = []; guardarBandejaLocal(); pintar(true); avisoBoton('Todo fuera.', 'Deshacer', () => { B = antes; guardarBandejaLocal(); pintar(true); }); },
  'dictado-listo': async () => { if (F.destino === 'compra') { const t = F.texto; F.texto = ''; await anadirALista(t); location.hash = '#compra'; return; } B = F.leido.map(i => ({ nombre: i.nombre, categoria: i.categoria, cantidad: i.cantidad, unidad: i.unidad, sitio: sitioDe(i.nombre, i.categoria), estado: 'listo' })).concat(B); F.texto = ''; guardarBandejaLocal(); pintar(true); },

  /* Las fotos y su IA */
  'f-guardar-solo': b => { b.disabled = true; return intentar(async () => { await guardarFotos(F.sitio, [], ahoraLocal()); F.resultado = null; F.paso = 'hecho'; pintar(true); window.scrollTo(0, 0); }); },
  'f-ia': () => { if (iaDe() === 'atajo') return lanzarAtajo(); F.paso = 'ia'; F.aMano = false; pintar(true); window.scrollTo(0, 0); if (iaDe() === 'otra') return mandarFotos(); },
  'f-atras': () => { F.paso = 'elegir'; olvidarPendiente(); pintar(true); window.scrollTo(0, 0); },
  'f-mandar': () => mandarFotos(),
  'ia-atajo': () => { apuntarPendiente(); abrirFuera(ATAJO); },
  'ia-lista': () => { recuerda('ia', 'atajo'); if (F.imagenes.length) return lanzarAtajo(); F.paso = 'elegir'; pintar(true); window.scrollTo(0, 0); },
  'ia-activar': () => ponerIA('activar'), 'ia-cambiar': () => ponerIA(null),
  'ia-hoja': () => abrirHoja(`<h2 class="h2">¿Qué IA tienes?</h2><p class="instr">Es la que saca la lista de una foto.</p>${opcionesIA()}`),
  'ia-elegir': b => {
    const v = b.dataset.v;
    if (!hojaAbierta()) { ponerIA(v); return; }
    cerrarHoja(); if (v === 'activar' && iaDe() === 'atajo') return; recuerda('ia', v);
    if (v !== 'activar') { pintar(true); aviso('Guardado.'); return; }
    F = flujoNuevo(null, 'foto'); F.paso = 'ia'; location.hash = '#foto';
  },
  'ia-sin': b => { b.disabled = true; return intentar(async () => { const { sitio } = F; await guardarFotos(sitio, [], ahoraLocal()); irAFoto(sitio, b.dataset.v); aviso('Foto guardada.'); }); },
  'f-lanzar': () => lanzarAtajo(),
  'f-pegar': async () => {
    let t = null;
    try { t = await navigator.clipboard.readText(); } catch (e) { /* no deja leer: a mano */ }
    if (t === null) ACCIONES['f-amano']();
    else if (t.trim()) leerRespuesta(t);
    else aviso(iaDe() === 'atajo' ? 'Aún no hay lista. Espera a que acabe el atajo y vuelve a tocar.' : 'No hay nada copiado. Copia su respuesta y vuelve.');
  },
  'f-amano': () => { F.aMano = true; pintar(true); $('#respuestaIA').focus(); },
  'f-leer': () => leerRespuesta($('#respuestaIA').value),

  /* Tu casa */
  invitar: () => hojaInvitar(),
  'mandar-invitacion': async () => {
    const d = { text: 'Te invito a nuestra nevera en Neverapp. Ábrelo en Safari:', url: H.url };
    if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(d.text + ' ' + d.url); aviso('Invitación copiada: mándasela.'); } catch (e) { aviso('No he podido compartirla desde aquí.'); }
  },
  'me-invitan': () => { Escaner.prepararSonido(); hojaMeInvitan(); },
  'volver-nombre': () => { Escaner.apagar(); bienvenida('nombre'); },
  'pegar-invitacion': async () => {
    try { const t = await navigator.clipboard.readText(); if (llaveDe(t)) { pedirUnirse(t); return; } } catch (e) { /* no deja leer: a mano */ }
    $('#pegarCaja').innerHTML = '<form class="linea-form" id="formPegar" autocomplete="off"><input placeholder="Pega aquí el enlace" aria-label="Enlace de la invitación" inputmode="url"><button type="submit">Entrar</button></form>'; $('#formPegar input').focus();
  },
  'copiar-invitacion': async () => { try { await navigator.clipboard.writeText(enlaceInvitar(invitacion)); aviso('Copiada. Ahora añade Neverapp a tu pantalla de inicio.'); } catch (e) { aviso('No se ha podido copiar. Copia el enlace del mensaje.'); } },
  'unir-juntar': () => unirse(H.s, true), 'unir-solo': () => unirse(H.s, false),
  dejar: () => abrirHoja('<h2 class="h2">Dejar de compartir</h2><p class="instr">En los dos casos, este móvil se queda con todo lo que hay ahora.</p><button class="btn principal" data-accion="dejar-yo">Salir solo yo</button><p class="instr">Los demás siguen compartiéndola.</p><button class="btn peligro" data-accion="dejar-todos" style="margin-top:18px">Cerrarla para todos</button><p class="instr">Cada móvil se queda con lo suyo y las invitaciones dejan de valer.</p>'),
  'dejar-yo': () => intentar(async () => { await Avisos.quitar().catch(() => {}); await LA.sincronizar(); await LA.salir(); cerrarHoja(); pintar(true); aviso('Ya no compartes la nevera.'); }),
  /* Los avisos */
  'avisos-si': b => { b.disabled = true; b.textContent = 'Activando…'; return (async () => {
    try {
      if (await Avisos.activar()) { recuerda('avisos', 'si'); aviso('Hecho: te aviso con la app cerrada.'); }
      else { recuerda('avisos', 'no'); aviso(AVISOS_APAGADOS); }
    } catch (e) { aviso('No se han podido activar: ' + (e.message || 'prueba otra vez.')); }
    pintar(true);
  })(); },
  'avisos-no': () => { recuerda('avisos', 'no'); pintar(true); aviso('Vale. Si cambias de idea, toca tu inicial, arriba.'); },
  'avisos-quitar': () => intentar(async () => { recuerda('avisos', 'no'); await Avisos.quitar(); pintar(true); aviso('Ya no te aviso.'); }),
  'dejar-todos': () => intentar(async () => { await LA.cerrarCasa(); await Avisos.soltar().catch(() => {}); cerrarHoja(); pintar(true); aviso('Cerrada para todos.'); }),
  copia: () => intentar(async () => {
    const nombre = `Neverapp ${ahoraLocal().slice(0, 10)}.json`, f = new File([await LA.copia()], nombre, { type: 'application/json' });
    let hecha = false;
    if (ES_IOS && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); hecha = true; } catch (e) { if (e.name !== 'AbortError') throw new Error('prueba otra vez.'); } }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); hecha = true; }
    if (hecha) { recuerda('copia', ahoraLocal()); pintar(true); aviso('Copia guardada.'); }
  }),
  reiniciar: () => abrirHoja(`<h2 class="h2">¿Empezar de cero?</h2><p class="instr">Se borra lo de este móvil y no se puede deshacer.${LA.casa ? ' Dejas de compartir la nevera; los demás no pierden nada.' : ''}</p><button class="btn peligro" data-accion="reiniciar-si">Sí, borrarlo todo</button><button class="btn secundario" data-accion="cerrar-hoja">No, déjalo</button>`),
  'reiniciar-si': () => intentar(async () => { await LA.borrarTodo(); B = []; guardarBandejaLocal(); recuerda('copia', null); location.hash = '#inicio'; location.reload(); }),
  aqui: () => { recuerda('aqui', '1'); bienvenida('nombre'); }
};

async function ponerEnLista(xs, desde) {
  const nuevas = [], ya = [];
  for (const x of xs) {
    const p = pendienteDe(x.nombre);
    if (p) { if (x.dicha && p.cantidad !== x.cantidad) await LA.cambiar('compra', p.id, { cantidad: x.cantidad, motivo: 'mano' }); ya.push(LA.uno('compra', p.id)); continue; }
    const c = desde || LA.lista('alimentos').find(a => coincide(a.nombre, x.nombre)), f = favDe(x.nombre);
    nuevas.push(await LA.crear('compra', { alimento: x.nombre, cantidad: x.cantidad, unidad: x.dicha ? x.unidad : (c && c.unidad) || (f && f.unidad) || 'uds', categoria: c ? catDe(c.categoria, c.nombre) : adivinarCat(x.nombre), motivo: 'mano', detalle: '', comprado: false }));
  }
  if (nuevas.length) await avisarLista(nuevas.map(c => c.id));
  return { nuevas, ya };
}
async function anadirALista(nombre, desde) {  // una cosa, o varias de una vez: «pan, 2 leches y tomates»
  const xs = desde ? [{ nombre, cantidad: 1 }] : leerLista(nombre);
  if (!xs.length && String(nombre).trim()) xs.push({ nombre: mayus(String(nombre).trim()), cantidad: 1, unidad: 'uds', categoria: 'Otros' });
  await intentar(async () => {
    const { nuevas, ya } = await ponerEnLista(xs, desde);
    if (nuevas.length) aviso(`${mayus(listaNatural(nuevas.map((c, i) => i ? minus(c.alimento) : c.alimento)))}, a la lista.`);
    else if (ya.length) aviso(`${listaNatural(ya.map(c => c.alimento))} ya ${ya.length > 1 ? 'están' : 'está'} en la lista.`);
  });
}
async function anadirFavorito(nombre) {
  nombre = String(nombre || '').trim();
  if (!nombre) return;
  if (favDe(nombre)) { aviso(`${nombre} ya es favorito.`); return; }
  const conocido = LA.lista('alimentos').find(a => coincide(a.nombre, nombre));
  await intentar(async () => {
    await LA.crear('favoritos', { alimento: conocido ? conocido.nombre : nombre.charAt(0).toUpperCase() + nombre.slice(1), minimo: 1, unidad: conocido ? conocido.unidad : adivinarUnidad(nombre), marca: '' });
    const r = await revisarFavoritos();
    aviso(mensajeFav(r) || `${nombre}: favorito. Mínimo 1.`);
  });
}
function textoLista() {
  const pend = LA.lista('compra').filter(c => !c.comprado);
  const d = new Date();
  let txt = `La compra (${d.getDate()} ${MESES_C[d.getMonth()]})\n`;
  CATS.forEach(cat => {
    const del = pend.filter(c => catDe(c.categoria, c.alimento) === cat);
    if (!del.length) return;
    txt += `\n${cat}\n` + del.map(c => `· ${c.alimento} ${c.unidad === 'uds' || !c.unidad ? '× ' + cant(c.cantidad) : cantUd(c.cantidad, c.unidad)}`).join('\n') + '\n';
  });
  return txt;
}
async function copiarLista() {
  const txt = textoLista();
  if (!LA.lista('compra').some(c => !c.comprado)) { aviso('La lista está vacía.'); return; }
  try { await navigator.clipboard.writeText(txt); }
  catch (e) {
    const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (er) { /* sin portapapeles */ }
    t.remove();
  }
  aviso('Lista copiada: pégala donde quieras.');
}

/* ---------- Mantener pulsado y deslizar en cada fila ---------- */
// La compra: mantener → tachar, cambiar o quitar; deslizar ← quitar, → tachar
function prepararFilaCompra(fila) {
  const id = fila.dataset.id, c = LA.uno('compra', id);
  if (!c) return;
  const tachar = () => ACCIONES.tachar({ dataset: { id } });
  const quitar = el => quitarConDeshacer('compra', id, el, `${c.alimento}, fuera de la lista.`);
  pulsable(fila, el => abrirMenu(el, [
    { texto: c.comprado ? 'Destachar' : 'Tachar: ya lo tengo', icono: I.check, hacer: tachar },
    { texto: 'Cambiar la cantidad', icono: I.lapiz, hacer: () => hojaCompra(id) },
    { texto: 'Quitar de la lista', icono: I.papelera, peligro: true, hacer: () => quitar(null) }
  ], () => hojaCompra(id)));
  deslizable(fila, { texto: 'Quitar', icono: I.papelera, hacer: quitar }, { texto: c.comprado ? 'Destachar' : 'Tachar', icono: I.check, hacer: tachar });
}

// Favoritos: mantener → cambiar, a la compra o dejar de serlo; deslizar ← dejar de ser favorito
function prepararFavorito(fila) {
  const id = fila.dataset.id, f = LA.uno('favoritos', id);
  if (!f) return;
  const quitar = el => quitarConDeshacer('favoritos', id, el, `${f.alimento} ya no es favorito.`, revisarFavoritos);
  pulsable(fila, el => abrirMenu(el, [
    { texto: 'Cambiar mínimo o marca', icono: I.lapiz, hacer: () => hojaFavorito(id) },
    pendienteDe(f.alimento) ? null : { texto: 'Añadir a la compra', icono: I.cesta, hacer: () => anadirALista(f.alimento) },
    { texto: 'Ya no es favorito', icono: I.papelera, peligro: true, hacer: () => quitar(null) }
  ], () => hojaFavorito(id)));
  deslizable(fila, { texto: 'Quitar', icono: I.papelera, hacer: quitar }, null);
}

// Un alimento (dibujado en la nevera o en la lista): mantener → cambiar, a la compra, favorito o se ha acabado
function prepararAlimento(elem) {
  const id = elem.dataset.id;
  pulsable(elem, el => {
    const a = LA.uno('alimentos', id);
    if (!a) return;
    const fav = favDe(a.nombre);
    abrirMenu(el, [
      { texto: 'Cambiar', icono: I.lapiz, hacer: () => hojaAlimento(id) },
      pendienteDe(a.nombre) ? null : { texto: 'Añadir a la compra', icono: I.cesta, hacer: () => anadirALista(a.nombre, a) },
      { texto: fav ? 'Quitar de favoritos' : 'Marcar como favorito', icono: I.estrella, hacer: () => intentar(async () => {
        if (fav) await LA.borrar('favoritos', fav.id);
        else await LA.crear('favoritos', { alimento: a.nombre, minimo: Math.max(1, Math.ceil(a.cantidad || 1)), unidad: a.unidad || 'uds', marca: '' });
        const r = await revisarFavoritos();
        aviso(mensajeFav(r) || (fav ? `${a.nombre} ya no es favorito.` : `${a.nombre}, favorito.`));
      }) },
      { texto: 'Se ha acabado', icono: I.papelera, peligro: true, hacer: () => { H = { tipo: 'alimento', id }; ACCIONES['ha-acabado'](); } }
    ], () => hojaAlimento(id));
  });
}

/* ---------- Escuchar la pantalla ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-accion]');
  if (!b || !ACCIONES[b.dataset.accion]) return;
  e.preventDefault();
  ACCIONES[b.dataset.accion](b, e);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'dictado') verDictado();
  if (t.id === 'respuestaIA') F.texto = t.value;
  if (t.dataset.b != null && B[Number(t.dataset.b)]) B[Number(t.dataset.b)][t.dataset.campo] = t.value;
  else if (t.dataset.campo && t.dataset.i != null && F && F.items[Number(t.dataset.i)]) F.items[Number(t.dataset.i)][t.dataset.campo] = t.value;
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.b != null) {  // en la bandeja: al ponerle nombre se sabe qué dibujo lleva y dónde va
    const x = B[Number(t.dataset.b)], n = t.value.trim();
    if (x && t.dataset.campo === 'nombre' && n) { x.categoria = adivinarCat(n); if (x.estado !== 'listo' && x.unidad === 'uds') x.unidad = adivinarUnidad(n); x.sitio = sitioDe(n, x.categoria); x.estado = 'listo'; }
    guardarBandejaLocal();
    setTimeout(() => { if (escribiendoEn($('#fotoCuerpo'))) esperaEscribir = true; else repintarBandeja(); }, 60);
    return;
  }
  if (!(t.dataset.campo && t.dataset.i != null && F && F.paso === 'revisar')) return;
  // Al cambiar el nombre o la categoría cambia el dibujo; y puede «volver» algo que no salía
  const fila = t.closest('.rev'), it = F.items[Number(t.dataset.i)];
  if (fila && it && (t.dataset.campo === 'nombre' || t.dataset.campo === 'categoria')) {
    if (t.dataset.campo === 'nombre' && it.categoria === 'Otros' && t.value.trim()) { it.categoria = adivinarCat(t.value); $('select[data-campo="categoria"]', fila).value = it.categoria; }
    const viejo = fila.querySelector('.rev-l1 > svg');
    if (viejo) viejo.outerHTML = dibujoDe(it.nombre || '?', it.categoria).svg;
  }
  if (t.dataset.campo === 'nombre') { const antes = F.quitar.length; prepararQuitar(); if (F.quitar.length !== antes) pintar(true); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, input = $('input', f), valor = input ? input.value.trim() : '';
  if (!valor) return;
  if (f.id === 'formAnadir') { input.value = ''; await anadirALista(valor); }
  if (f.id === 'formApuntar') { const h = H; input.value = ''; input.focus(); await enCola(() => apuntar(valor, h)); }
  if (f.id === 'formFav') { input.value = ''; input.blur(); for (const x of leerLista(valor)) await anadirFavorito(x.nombre); }
  if (f.id === 'formNombre') { input.value = ''; input.blur(); await intentar(async () => { await LA.cambiar('equipo', LA.yo().id, { nombre: mayus(valor) }); aviso(`Hola, ${mayus(valor)}.`, LA.yo()); }); }
  if (f.id === 'formPegar') pedirUnirse(valor);
  if (f.id === 'formGastar') {
    const k = H && H.k; cerrarHoja();
    await intentar(async () => { const n = mayus(valor), cat = adivinarCat(n); if (k && !LA.uno('codigos', k)) await LA.crear('codigos', { id: k, nombre: n, categoria: cat, unidad: adivinarUnidad(n), sitio: sitioDe(n, cat) }); await gastar(n); });
  }
  if (f.id === 'formEntrar') {
    input.blur();
    await intentar(async () => {
      const p = await LA.crear('equipo', { nombre: mayus(valor) }); await LA.entrar(p.id);
      if (invitacion) { await unirse(invitacion, false); if (LA.casa) return; }
      cerrarHoja(); limpiarDireccion(); pintar(true); if (!invitacion) aviso(`Hola, ${p.nombre}.`, p);
    });
  }
});
$('#inCamara').addEventListener('change', e => tomarFotos(e.target));
$('#inGaleria').addEventListener('change', e => tomarFotos(e.target));
$('#inCodigo').addEventListener('change', e => { const a = e.target.files[0]; e.target.value = ''; if (a) intentar(async () => { const x = await Escaner.deFoto(a); if (x) await alLeerCodigo(x); else aviso('No veo ningún código en la foto. Acércate un poco más.'); }); });
$('#inCopia').addEventListener('change', e => { const a = e.target.files[0]; e.target.value = ''; if (a) intentar(async () => {
  if (LA.lista('alimentos').length && !confirm('La copia sustituye lo que hay ahora en este móvil. ¿Seguimos?')) return;
  await LA.recuperar(await a.text()); await revisarFavoritos();
  if (!LA.yo()) { bienvenida('nombre'); return; }
  if (hojaAbierta()) cerrarHoja();
  location.hash = '#inicio'; pintar(true); aviso(`Copia recuperada: ${LA.lista('alimentos').length} cosas.`);
}); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (menuAbierto) cerrarMenu(); else if (hojaAbierta()) ACCIONES['cerrar-hoja'](); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) Escaner.apagar(); else encenderCamara(); });

/* ---------- Avisar a los demás: lo añadido a mano a la lista y la compra hecha ---------- */
const AVISOS_APAGADOS = 'Están apagados en el móvil. Enciéndelos en Ajustes › Notificaciones › Neverapp.';
let JUNTAR = 60e3; const COMO_MUCHO = 5 * 60e3;  // lo que se añade seguido va en un solo aviso, un minuto después de lo último
const quienesReciben = () => { const yo = LA.yo() || {}; return [...new Set(LA.avisados().map(x => x.quien))].filter(q => q !== yo.id && persona(q)).map(q => persona(q).nombre); };
const contar = xs => xs.length > 5 ? `${xs.slice(0, 4).join(', ')} y ${xs.length - 4} cosas más` : listaNatural(xs);
const deLista = ns => contar(ns.map((n, i) => i ? minus(n) : mayus(n)));
const lote = () => { try { return JSON.parse(recuerda('lote')); } catch (e) { return null; } };
async function avisarLista(ids) {
  if (!LA.casa) return;
  const t = Date.now(); let l = lote();
  if (!l || t - l.ultimo > JUNTAR || t - l.primero > COMO_MUCHO) l = { primero: t, ids: [] };
  l.ultimo = t; l.ids.push(...ids); recuerda('lote', JSON.stringify(l));
  await mandarLote(l);
}
async function mandarLote(l) {  // lo que se ha quitado mientras tanto no se cuenta
  const ns = l.ids.map(i => LA.uno('compra', i)).filter(c => c && !c.comprado).map(c => c.alimento), yo = LA.yo() || {};
  await LA.mandarAviso('lista', ns.length ? { t: `${yo.nombre} ha añadido a la lista`, b: `${deLista(ns)}.`, g: 'lista-' + yo.id } : null, Math.min(JUNTAR, l.primero + COMO_MUCHO - Date.now()) / 1000);
}
async function repasarLote(id) { const l = lote(); if (LA.casa && l && l.ids.includes(id) && Date.now() - l.ultimo < JUNTAR * .9) await mandarLote(l); }
async function avisarCompra(ns, quedan) {
  const yo = LA.yo() || {};
  await LA.mandarAviso('hecha', { t: `${yo.nombre} ha hecho la compra`, b: `${deLista(ns)}.${quedan ? ` ${quedan === 1 ? 'Queda 1 cosa' : `Quedan ${quedan} cosas`} por comprar.` : ''}`, g: 'hecha-' + yo.id }, 0);
}
// Se pregunta una vez, en la compra y solo si hay alguien más en casa.
const preguntarAvisos = () => !!LA.casa && LA.equipo().length > 1 && !recuerda('avisos') && Avisos.puede() && Avisos.permiso() !== 'denied' && !Avisos.mio();
function avisosHTML() {
  const instr = x => `<p class="instr">${x}</p>`, los = quienesReciben(), otros = los.length ? instr(`También los recibe${los.length > 1 ? 'n' : ''} ${esc(listaNatural(los))}.`) : '';
  if (!Avisos.puede()) return instr(ES_IOS && !INSTALADA ? 'Para recibirlos, pon Neverapp en tu pantalla de inicio y ábrela desde su icono.' : 'Este móvil no deja recibir avisos en apps web.') + otros;
  if (Avisos.permiso() === 'denied') return instr(AVISOS_APAGADOS) + otros;
  if (Avisos.mio() && Avisos.permiso() === 'granted') return instr('Te aviso cuando los de casa añaden algo a la lista o hacen la compra.') + otros + '<button class="btn fantasma" data-accion="avisos-quitar">Quitar los avisos</button>';
  return instr('Entérate, con la app cerrada, cuando los de casa añadan algo a la lista o hagan la compra.') + otros + '<button class="btn menta" data-accion="avisos-si">Avísame</button>';
}
let repasados = '';  // en cada casa y cada vez que se abre: que este móvil siga apuntado
function repasarAvisos() {
  if (!LA.casa) { repasados = ''; return; }
  if (LA.red !== 'al-dia' || repasados === LA.casa.llave || recuerda('avisos') !== 'si') return;
  repasados = LA.casa.llave; Avisos.repasar().catch(() => {});
}
// Al tocar un aviso se va a la lista, la abra como la abra el móvil.
async function irDeAviso() {
  const x = await LA.apuntado('ir').catch(() => null);
  if (!x) return;
  await LA.apuntar('ir', null);
  if (Date.now() - x.cuando < 60e3 && LA.yo()) { if (hojaAbierta()) cerrarHoja(); location.hash = '#compra'; }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (!e.data || !e.data.aviso) return; LA.sincronizar(); if (e.data.aviso === 'ir') irDeAviso(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) irDeAviso(); });

/* ---------- Lo que hacen los otros móviles de casa ---------- */
function mensajeAjeno(cambios) {
  const de = c => (c.por && persona(c.por)) || null;
  const nom = c => de(c) ? de(c).nombre : 'Alguien';
  const f = cambios.find(c => c.col === 'fotos' && c.accion === 'crear' && c.item);
  if (f) return [`${nom(f)} ha hecho fotos a ${laSitio(f.item.sitio)}: ya está al día`, de(f)];
  const t = cambios.find(c => c.col === 'compra' && c.accion === 'cambiar' && c.item && c.item.comprado && c.item.compradoPor === c.por);
  if (t) return [`${nom(t)} ha tachado ${t.item.alimento.toLowerCase()}`, de(t)];
  const n = cambios.find(c => c.col === 'compra' && c.accion === 'crear' && c.item);
  if (n) return [n.item.motivo === 'favorito' ? `${n.item.alimento} ha pasado sola a la lista: se está acabando` : `${nom(n)} ha añadido ${n.item.alimento.toLowerCase()} a la lista`, de(n)];
  const v = cambios.find(c => c.col === 'favoritos' && c.item);
  if (v) return [`${nom(v)} ha cambiado el favorito ${v.item.alimento.toLowerCase()}`, de(v)];
  const i = cambios.find(c => c.col === 'casa' && c.item && c.item.nota && c.item.nota_por === c.por);
  if (i) return [`${nom(i)} ha dejado una nota en el imán: «${i.item.nota}»`, de(i)];
  return null;
}

/* =====================================================================
   Arranque
   ===================================================================== */
function ir() {
  if (/unirse=/.test(location.hash)) { const s = llaveDe(location.hash); if (LA.yo()) limpiarDireccion(); if (s && !(LA.casa && LA.casa.llave === s)) pedirUnirse(s); }
  const p = location.hash.slice(1), antes = actual;
  actual = PANTALLAS.includes(p) ? p : 'inicio';
  document.querySelectorAll('.pantalla').forEach(s => { s.hidden = s.id !== 'p-' + actual; });
  document.body.classList.toggle('en-inicio', actual === 'inicio');  // en el inicio, el suelo de madera llega hasta abajo
  if (actual === 'foto' && (!F || F.paso === 'hecho')) F = flujoNuevo();
  if (antes === 'foto' && actual !== 'foto') { Escaner.apagar(); olvidarPendiente(); }
  if (hojaAbierta() && !['unirse', 'bienvenida'].includes(H && H.tipo)) cerrarHoja();
  pintar(true);
  window.scrollTo(0, 0);
  encenderCamara();
}
document.addEventListener('DOMContentLoaded', async () => {
  $('#hojaX').innerHTML = I.x; $('#linterna').innerHTML = I.linterna;
  arrastrarLente();
  F = flujoNuevo();
  try { await LA.listo; } catch (e) { pintar(true); aviso('Este navegador no deja guardar datos. Sal del modo privado y vuelve a abrirla.'); return; }
  try { B = JSON.parse(recuerda('bandeja') || '[]').map(b => Object.assign(b, { estado: b.nombre ? 'listo' : 'nuevo' })); } catch (e) { B = []; }
  LA.alCambiar(cambios => {
    pintarPronto(); repasarAvisos();
    for (const c of cambios) if (c.propio && c.col === 'compra' && c.accion !== 'cambiar') repasarLote(c.id);
    if (cambios.some(c => c.cerrada)) { Avisos.soltar().catch(() => {}); aviso('Han cerrado la nevera compartida. Aquí sigue todo lo tuyo.'); }
    const ajenos = cambios.filter(c => c.propio === false && c.por);
    if (ajenos.some(c => c.col === 'compra')) quitarRepetidos();
    const m = ajenos.length ? mensajeAjeno(ajenos) : null;
    if (m) aviso(m[0], m[1]);
  });
  window.addEventListener('hashchange', ir);
  await recuperarPendiente(); await irDeAviso(); repasarAvisos();
  if (!LA.yo()) invitacion = /unirse=/.test(location.hash) ? llaveDe(location.hash) : '';
  ir();
  if (!LA.yo() && !hojaAbierta() && !(H && H.tipo === 'bienvenida')) bienvenida();
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const teniaDueno = !!navigator.serviceWorker.controller, abierta = Date.now();
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Versión nueva: entra sola si se acaba de abrir y no se está haciendo nada; si no, la próxima vez.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (teniaDueno && Date.now() - abierta < 6000 && !hojaAbierta() && !escribiendoEn(document.body) && !Escaner.encendida) location.reload(); });
}
