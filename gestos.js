/* =====================================================================
   Neverapp · los gestos, como en ByCash: mantener pulsado abre un menú,
   deslizar una fila la quita o la tacha, y la pastilla de la barra de
   abajo se arrastra. Al final, los arreglos para el teclado del iPhone.
   ===================================================================== */
'use strict';
let menuAbierto = false, tragarClic = false;

// Un aviso con un botón, como «Pan, fuera de la lista · Deshacer»
function avisoBoton(texto, boton, alTocar) {
  const el = $('#aviso');
  el.innerHTML = `<span>${esc(texto)}</span><button class="deshacer" type="button">${esc(boton)}</button>`;
  $('button', el).onclick = () => { el.classList.remove('ver', 'con-boton'); alTocar(); };
  el.classList.add('ver', 'con-boton');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => el.classList.remove('ver', 'con-boton'), 5000);
}

// Pulsar y mantener: a los 450 ms, vibra y abre el menú. Si el dedo se mueve, no cuenta.
function pulsable(elem, alMantener) {
  let reloj = null, x0 = 0, y0 = 0;
  const cancelar = () => { clearTimeout(reloj); reloj = null; elem.classList.remove('apretando'); };
  elem.addEventListener('pointerdown', e => {
    if (e.button || menuAbierto) return;
    x0 = e.clientX; y0 = e.clientY;
    elem.classList.add('apretando');
    reloj = setTimeout(() => {
      reloj = null;
      elem.classList.remove('apretando');
      tragarClic = true;  // el toque con el que se suelta no cuenta
      if (navigator.vibrate) navigator.vibrate(12);
      alMantener(elem);
    }, 450);
  });
  elem.addEventListener('pointermove', e => { if (reloj && (Math.abs(e.clientX - x0) > 9 || Math.abs(e.clientY - y0) > 9)) cancelar(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => elem.addEventListener(ev, () => { if (reloj) cancelar(); }));
  elem.addEventListener('contextmenu', e => { e.preventDefault(); cancelar(); if (!menuAbierto) alMantener(elem); });
}
document.addEventListener('pointerup', () => { if (tragarClic) setTimeout(() => { tragarClic = false; }, 80); }, true);
document.addEventListener('click', e => { if (tragarClic) { e.stopPropagation(); e.preventDefault(); } }, true);

// Deslizar una fila. Arriba y abajo sigue siendo bajar la página.
function deslizable(elem, izquierda, derecha) {
  let x0 = 0, y0 = 0, dx = 0, ancho = 0, puntero = null, activo = false, decidido = false, rojo = null, verde = null;
  const capa = (clase, a) => {
    const s = document.createElement('span');
    s.className = 'accion ' + clase; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = a.icono + `<span>${esc(a.texto)}</span>`;
    elem.appendChild(s);
    return s;
  };
  const umbral = () => Math.min(110, ancho * 0.3);
  function mover(v) {
    dx = v;
    elem.style.setProperty('--dx', v + 'px');
    if (rojo) { rojo.style.width = Math.max(0, -v) + 'px'; rojo.classList.toggle('listo', -v >= umbral()); }
    if (verde) { verde.style.width = Math.max(0, v) + 'px'; verde.classList.toggle('listo', v >= umbral()); }
  }
  elem.classList.add('desliza');
  elem.volver = () => { elem.classList.remove('arrastrando'); mover(0); };
  elem.addEventListener('pointerdown', e => {
    if (e.button || menuAbierto) return;
    x0 = e.clientX; y0 = e.clientY; puntero = e.pointerId; activo = true; decidido = false; ancho = elem.offsetWidth;
  });
  elem.addEventListener('pointermove', e => {
    if (!activo || e.pointerId !== puntero) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (!decidido) {
      if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
      if (Math.abs(my) >= Math.abs(mx)) { activo = false; return; }  // va hacia arriba o abajo: es bajar la página
      decidido = true;
      elem.classList.remove('apretando');
      elem.classList.add('arrastrando');
      try { elem.setPointerCapture(puntero); } catch (err) { /* algunos navegadores no lo dejan: sigue igual */ }
      if (!rojo && izquierda) rojo = capa('a-quitar', izquierda);
      if (!verde && derecha) verde = capa('a-tachar', derecha);
    }
    let v = mx > 0 ? mx - 10 : mx + 10;
    if ((v > 0 && !derecha) || (v < 0 && !izquierda)) v *= 0.2;  // hacia donde no hay nada, se resiste
    mover(Math.max(-ancho, Math.min(ancho, v)));
  });
  elem.addEventListener('pointerup', () => {
    if (!activo) return;
    activo = false;
    if (!decidido) return;
    tragarClic = true; setTimeout(() => { tragarClic = false; }, 120);
    elem.classList.remove('arrastrando');
    if (dx <= -umbral() && izquierda) { mover(-ancho); izquierda.hacer(elem); }
    else if (dx >= umbral() && derecha) { mover(0); derecha.hacer(elem); }
    else mover(0);
  });
  elem.addEventListener('pointercancel', () => { if (activo && decidido) elem.volver(); activo = false; });
}

// El menú: una copia de lo pulsado, algo más grande, y debajo (o encima, si no cabe) lo que se puede hacer.
// Lo que borra pide un segundo toque. Tocar la copia hace lo de siempre.
function abrirMenu(elem, items, alTocarCopia) {
  if (hojaAbierta()) cerrarHoja();
  const capa = $('#capaMenu');
  capa.querySelectorAll('.copia, .menu').forEach(x => x.remove());
  const r = elem.getBoundingClientRect();
  const copia = elem.cloneNode(true);
  copia.classList.remove('apretando', 'arrastrando', 'desliza');
  copia.querySelectorAll('.accion').forEach(x => x.remove());
  copia.querySelectorAll('[data-accion]').forEach(x => x.removeAttribute('data-accion'));
  copia.removeAttribute('data-accion');
  copia.classList.add('copia');
  copia.setAttribute('aria-hidden', 'true');
  copia.style.cssText = `width:${r.width}px;left:${r.left}px;top:${r.top}px;--dx:0px`;
  const menu = document.createElement('div');
  menu.className = 'menu'; menu.setAttribute('role', 'menu');
  items.filter(Boolean).forEach(it => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = it.peligro ? 'peligro' : ''; b.setAttribute('role', 'menuitem');
    b.innerHTML = `<span class="texto">${esc(it.texto)}</span>${it.icono || ''}`;
    let armado = false;
    b.onclick = () => {
      if (it.confirmar && !armado) { armado = true; b.classList.add('confirmar'); $('.texto', b).textContent = it.confirmar; return; }
      cerrarMenu(); it.hacer();
    };
    menu.appendChild(b);
  });
  capa.append(copia, menu);
  capa.hidden = false;
  const alto = copia.offsetHeight, mh = menu.offsetHeight, mw = menu.offsetWidth;
  const techo = 12, suelo = window.innerHeight - 92;
  let top = r.top, menuTop;
  if (top + alto + 10 + mh <= suelo) menuTop = top + alto + 10;
  else if (top - 10 - mh >= techo) { menuTop = top - 10 - mh; menu.classList.add('arriba'); }
  else { top = Math.max(techo, suelo - mh - 10 - alto); copia.style.top = top + 'px'; menuTop = top + alto + 10; }
  menu.style.top = menuTop + 'px';
  menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - mw - 8)) + 'px';
  copia.onclick = () => { cerrarMenu(); if (alTocarCopia) alTocarCopia(); };
  menuAbierto = true;
  requestAnimationFrame(() => capa.classList.add('abierta'));
}
function cerrarMenu() {
  if (!menuAbierto) return;
  menuAbierto = false;
  const capa = $('#capaMenu');
  capa.classList.remove('abierta');
  setTimeout(() => { if (menuAbierto) return; capa.hidden = true; capa.querySelectorAll('.copia, .menu').forEach(x => x.remove()); pintarPronto(); }, 200);
}
$('#menuFondo').addEventListener('click', () => cerrarMenu());
$('#capaMenu').addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// Quitar algo al momento, con «Deshacer» (lo vuelve a poner tal cual, con su id)
function plegar(fila) {
  if (!fila || !fila.isConnected) return;
  fila.style.height = fila.offsetHeight + 'px';
  void fila.offsetHeight;
  fila.style.transition = 'height .25s ease, opacity .18s'; fila.style.overflow = 'hidden'; fila.style.height = '0px'; fila.style.opacity = '0';
}
function quitarConDeshacer(col, id, fila, texto, despues) {
  const antes = LA.uno(col, id);
  if (!antes) return;
  setTimeout(() => plegar(fila), 120);
  return intentar(async () => {
    await LA.borrar(col, id);
    if (despues) await despues();
    avisoBoton(texto, 'Deshacer', () => intentar(async () => { await LA.crear(col, antes); if (despues) await despues(); }));
  });
}
// La lente de la barra: se desliza a la pestaña elegida y se puede arrastrar con el dedo, como en ByCash
let lentePuesta = false;
function moverLente(x, ancho) {
  const nav = $('#nav');
  nav.style.setProperty('--lente-x', x + 'px');
  nav.style.setProperty('--lente-ancho', ancho + 'px');
}
function ponerLente(deslizar) {
  const nav = $('#nav'), lente = $('#lente'), a = $('#nav a.activa');
  if (!lente || nav.classList.contains('arrastrando')) return;
  lente.style.opacity = a ? '1' : '0';  // en Tu casa y en la cámara no hay pestaña elegida
  if (!a || !a.offsetWidth) return;
  const quieta = !deslizar || !lentePuesta;
  if (quieta) lente.classList.add('quieta');
  moverLente(a.offsetLeft - 2, a.offsetWidth + 4);
  if (quieta) { void lente.offsetWidth; lente.classList.remove('quieta'); }
  lentePuesta = true;
}
function arrastrarLente() {
  const nav = $('#nav');
  let puntero = null, x0 = 0, y0 = 0, xDedo = 0, arrastrando = false, soltadaEn = 0, reloj = null;
  const botones = () => [...nav.querySelectorAll('a')];
  const centro = b => b.offsetLeft + b.offsetWidth / 2;
  const xDe = clientX => { const bs = botones(); const x = clientX - nav.getBoundingClientRect().left - nav.clientLeft; return Math.max(centro(bs[0]), Math.min(centro(bs[bs.length - 1]), x)); };
  const cercana = x => botones().reduce((a, b) => Math.abs(centro(b) - x) < Math.abs(centro(a) - x) ? b : a);
  function seguir() {
    const x = xDe(xDedo), ancho = botones()[0].offsetWidth + 4, encima = cercana(x);
    moverLente(x - ancho / 2, ancho);
    $('#lente').style.opacity = '1';
    botones().forEach(b => b.classList.toggle('encima', b === encima));
  }
  function levantar() {
    clearTimeout(reloj); reloj = null;
    arrastrando = true;
    nav.classList.add('arrastrando');
    try { nav.setPointerCapture(puntero); } catch (err) { /* sigue igual */ }
    seguir();
  }
  function soltar(e, elegir) {
    if (e.pointerId !== puntero) return;
    clearTimeout(reloj); reloj = null; puntero = null;
    if (!arrastrando) return;
    arrastrando = false; soltadaEn = Date.now();
    nav.classList.remove('arrastrando');
    botones().forEach(b => b.classList.remove('encima'));
    const b = elegir ? cercana(xDe(e.clientX)) : null;
    if (b && b.dataset.nav !== actual) location.hash = b.getAttribute('href'); else ponerLente(true);
  }
  nav.addEventListener('pointerdown', e => {
    if (e.button || arrastrando) return;
    puntero = e.pointerId; x0 = xDedo = e.clientX; y0 = e.clientY;
    clearTimeout(reloj);
    reloj = e.target.closest('a') ? setTimeout(levantar, 200) : null;  // con el dedo quieto en una pestaña, también se levanta
  });
  nav.addEventListener('pointermove', e => {
    if (e.pointerId !== puntero) return;
    xDedo = e.clientX;
    if (arrastrando) { seguir(); return; }
    const mx = Math.abs(e.clientX - x0), my = Math.abs(e.clientY - y0);
    if (mx >= 8 && mx >= my) levantar();
    else if (my > 10) { clearTimeout(reloj); reloj = null; }
  });
  nav.addEventListener('pointerup', e => soltar(e, true));
  nav.addEventListener('pointercancel', e => soltar(e, false));
  nav.addEventListener('lostpointercapture', e => { if (e.target === nav) soltar(e, false); });
  nav.addEventListener('click', e => { if (Date.now() - soltadaEn < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
}
window.addEventListener('resize', () => ponerLente(false));

/* ---------- El teclado del iPhone (medido en ByCash con iOS 26 y 27) ----------
   Con el teclado abierto, la hoja se pone encima y se encoge a lo que se ve. Y al cerrarlo, iOS a veces deja la app
   unos 60 px más baja: se quita y se pone el contenido en el mismo instante para que la vuelva a medir. */
(function () {
  const vis = window.visualViewport;
  if (!vis) return;
  let pendiente = false, anterior = '';
  const VARS = ['--vv-alto', '--vv-abajo', '--fijo-abajo'];
  const esCampo = e => !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(button|checkbox|radio|range|submit|reset|color|file|hidden|image)$/i.test(e.type)));
  function verCampo() {
    const a = document.activeElement, hoja = $('.hoja-panel');
    if (!esCampo(a) || !hoja.contains(a)) return;
    const r = a.getBoundingClientRect(), h = hoja.getBoundingClientRect(), tope = h.top + 60, fondo = h.bottom - 16;
    if (r.bottom > fondo) hoja.scrollTop += r.bottom - fondo; else if (r.top < tope) hoja.scrollTop -= tope - r.top;
  }
  function ajustar() {
    pendiente = false;
    const alto = innerHeight, arriba = Math.max(0, Math.round(vis.offsetTop)), vista = Math.round(vis.height), zoom = Math.abs((vis.scale || 1) - 1) > 0.01;
    const teclado = !zoom && esCampo(document.activeElement) && alto - vista > 120;
    const v = teclado ? { '--vv-alto': vista, '--vv-abajo': Math.max(0, alto - arriba - vista) } : !zoom && arriba > 0 ? { '--vv-abajo': -arriba, '--fijo-abajo': -arriba } : {};
    if (JSON.stringify(v) === anterior) return;
    anterior = JSON.stringify(v);
    VARS.forEach(k => k in v ? document.documentElement.style.setProperty(k, v[k] + 'px') : document.documentElement.style.removeProperty(k));
    document.body.classList.toggle('con-teclado', teclado);
    if (teclado) verCampo();
  }
  function programar() { if (pendiente) return; pendiente = true; requestAnimationFrame(ajustar); setTimeout(() => { if (pendiente) ajustar(); }, 120); }
  let medida = { w: innerWidth, a: innerHeight }, reloj = null;
  function anotar() { if (innerWidth !== medida.w) medida = { w: innerWidth, a: innerHeight }; else medida.a = Math.max(medida.a, innerHeight); }
  function curar() {
    if (navigator.standalone !== true || esCampo(document.activeElement)) return;
    const bueno = screen.height > screen.width && innerWidth === screen.width ? Math.max(medida.a, screen.height) : medida.a, falta = bueno - innerHeight;
    if (falta <= 4 || falta > 200) return;
    const y = scrollY;
    document.body.style.display = 'none'; void document.body.offsetHeight; document.body.style.display = '';
    scrollTo(scrollX, y); programar();
  }
  vis.addEventListener('resize', () => { programar(); clearTimeout(reloj); reloj = setTimeout(curar, 280); });
  vis.addEventListener('scroll', programar);
  window.addEventListener('resize', () => { anotar(); programar(); });
  document.addEventListener('focusin', () => { programar(); setTimeout(verCampo, 350); });
  document.addEventListener('focusout', () => { [150, 600].forEach(ms => setTimeout(curar, ms)); setTimeout(programar, 60); });
})();
