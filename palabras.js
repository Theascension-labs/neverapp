/* =====================================================================
   Neverapp · entender las palabras
   De «dos yogures, media docena de huevos y leche» a una lista; de la
   ficha de un producto escaneado a un nombre corto; y saber que «Huevos»
   y «huevo» son lo mismo. No usa red ni inteligencia artificial.
   ===================================================================== */
'use strict';
const plano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- ¿Es lo mismo? «Huevos» es «huevo» y «Huevos camperos», pero «Tomate frito» no es «Tomates» ---------- */
function palabra(w) {
  if (w.length > 4 && /[rlndzj]es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s')) return w.slice(0, -1);
  return w;
}
const norm = s => plano(s).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean).map(palabra).join(' ');
const CAMBIAN = ['de', 'del', 'en', 'con', 'sin', 'frito', 'frita', 'triturado', 'rallado', 'zumo', 'polvo', 'light'];
function coincide(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [corto, largo] = x.length <= y.length ? [x, y] : [y, x];
  return largo.startsWith(corto + ' ') && !CAMBIAN.includes(largo.slice(corto.length + 1).split(' ')[0]);
}

/* ---------- De qué tipo es: por el dibujo que le toca ---------- */
const TIPO = { // dibujo → [categoría, unidad de siempre]
  zumo: ['Bebidas', 'bricks'], agua: ['Bebidas', 'botellas'], lata: ['Bebidas', 'latas'], vino: ['Bebidas', 'botellas'],
  bote: ['Conservas y botes', 'botes'], latita: ['Conservas y botes', 'latas'], brick: ['Conservas y botes', 'bricks'],
  especia: ['Salsas y especias', 'botes'], salsa: ['Salsas y especias', 'botes'], aceite: ['Salsas y especias', 'botellas'],
  huevos: ['Lácteos y huevos', 'uds'], yogur: ['Lácteos y huevos', 'uds'], leche: ['Lácteos y huevos', 'bricks'], mantequilla: ['Lácteos y huevos', 'uds'], queso: ['Lácteos y huevos', 'uds'], tarrina: ['Lácteos y huevos', 'tarrinas'],
  pan: ['Pan y bollería', 'uds'], pollo: ['Carne y embutido', 'bandejas'], embutido: ['Carne y embutido', 'paquetes'], carne: ['Carne y embutido', 'bandejas'], pescado: ['Pescado', 'uds'],
  congelado: ['Congelados', 'bolsas'], paquete: ['Pasta, arroz y legumbres', 'paquetes'], lechuga: ['Verduras', 'uds'], champinon: ['Verduras', 'bandejas'], verdura: ['Verduras', 'uds']
};
['manzana', 'naranja', 'limon', 'platano', 'fresa', 'uvas', 'pera'].forEach(t => { TIPO[t] = ['Frutas', 'uds']; });
['tomate', 'zanahoria', 'pimiento', 'cebolla', 'brocoli', 'maiz', 'patata', 'pepino'].forEach(t => { TIPO[t] = ['Verduras', 'uds']; });
const ES_DULCE = /galleta|cola ?cao|cafe|azucar|cereal|muesli|avena|chocolat|cacao|bizcocho|magdalena|turron|miel|mermelada|confitura|infusion|manzanilla|\bte\b/;
function tipoDe(nombre) {  // [categoría, unidad], o null si no suena de nada
  const n = plano(nombre);
  if (/congelad|helado|croqueta|\bhielo\b/.test(n)) return TIPO.congelado;
  if (/hummus|guacamole/.test(n)) return ['Otros', 'tarrinas'];
  if (/\bsal\b/.test(n)) return ['Salsas y especias', 'paquetes'];
  if (/^tapers? |^tupper|sobras/.test(n)) return ['Tápers y sobras', 'tápers'];
  if (/patatas fritas|palomitas|frutos? secos?|nuez|nueces|almendra|cacahuete|pistacho|anacardo/.test(n) && !/bebida|leche|moscada/.test(n)) return ['Desayuno y dulces', 'bolsas'];
  const r = REGLAS_DIBUJO.find(([rx]) => rx.test(n));
  if (r && ES_DULCE.test(n) && ['paquete', 'bote'].includes(r[1])) return ['Desayuno y dulces', TIPO[r[1]][1]];
  if (r) return TIPO[r[1]] || null;
  return ES_DULCE.test(n) ? ['Desayuno y dulces', 'paquetes'] : null;
}
const adivinarCat = nombre => (tipoDe(nombre) || ['Otros'])[0];
const adivinarUnidad = nombre => (tipoDe(nombre) || ['', 'uds'])[1];
// Lo que se trajo de la Nevera al día puede llevar categorías de antes: se leen como las de ahora.
const catDe = (c, nombre) => CATS.includes(c) ? c : nombre ? adivinarCat(nombre) : 'Otros';
function sitioDe(nombre, cat) {
  const n = plano(nombre);
  if (['Pasta, arroz y legumbres', 'Conservas y botes', 'Desayuno y dulces', 'Pan y bollería'].includes(cat)) return 'despensa';
  if (cat === 'Salsas y especias') return /mayonesa|ketchup|mostaza|alioli/.test(n) ? 'nevera' : 'despensa';
  if (/\bajos?\b|cebolla|patata|boniato|platano/.test(n)) return 'despensa';
  return 'nevera';
}

/* ---------- Leer una lista dicha o escrita ---------- */
const NUMEROS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, medio: 0.5, media: 0.5 };
const NUM = '(?:\\d+(?:[.,]\\d+)?|½|(?:' + Object.keys(NUMEROS).join('|') + ')(?![\\p{L}]))';
const ENVASES = [[/^(botellas?|botellines?)$/, 'botellas'], [/^(bricks?|briks?|brics?|carton(?:es)?|tetrabriks?|tetra\s?briks?)$/, 'bricks'], [/^(botes?|tarros?|frascos?)$/, 'botes'],
  [/^(paquetes?|cajas?|packs?|sobres?)$/, 'paquetes'], [/^latas?$/, 'latas'], [/^bolsas?$/, 'bolsas'], [/^tarrinas?$/, 'tarrinas'], [/^(tapers?|tuppers?|tupers?|tupperwares?)$/, 'tápers'],
  [/^mallas?$/, 'mallas'], [/^(piezas?|trozos?|bloques?|cu[nñ]as?|envases?|barras?|unidad|unidades|uds?)$/, 'uds'], [/^bandejas?$/, 'bandejas'], [/^(kg|kgs|kilos?|kilogramos?)$/, 'kg'], [/^(g|gr|grs|gramos?)$/, 'g'], [/^(l|litros?)$/, 'l'], [/^docenas?$/, 'docena']];
const envase = w => { const e = ENVASES.find(([rx]) => rx.test(plano(w))); return e ? e[1] : ''; };
const RELLENO = /^(?:y|e|tambi[eé]n|luego|adem[aá]s|tengo|tenemos|hay|quedan?|me quedan?|nos quedan?|compra|comprar|a[nñ]ade|apunta|falta|faltan|necesito|necesitamos|hacen? falta|creo que|unos|unas|algo de|el|la|los|las)\s+/i;
const SINGULAR_DE = { leches: 'leche', panes: 'pan', aguas: 'agua', aceites: 'aceite', arroces: 'arroz', mantequillas: 'mantequilla', cafes: 'café', atunes: 'atún' };
const numero = w => w === '½' ? 0.5 : NUMEROS[plano(w)] !== undefined ? NUMEROS[plano(w)] : parseFloat(String(w).replace(',', '.'));

function leerTrozo(t) {  // «2 bricks de leche entera» → { nombre, cantidad, unidad }
  let cantidad = null, unidad = '';
  t = t.trim() + ' ';
  for (let antes = ''; antes !== t;) { antes = t; t = t.replace(RELLENO, ''); }
  t = t.trim();
  t = t.replace(/^(?:un )?par de\s+/i, '2 ');
  let m = new RegExp('^' + NUM + '(?=$|[\\s.x×a-zA-Z])', 'iu').exec(t);
  if (m) {
    cantidad = numero(m[0]);
    t = t.slice(m[0].length).replace(/^\s*[x×]\s+/i, ' ').trim();
  }
  m = /^([\p{L}]+)\.?(?:\s+(?:de\s+)?|$)/u.exec(t);
  if (m && envase(m[1]) && (cantidad !== null || /\sde\s/i.test(m[0] + ' '))) { unidad = envase(m[1]); t = t.slice(m[0].length); }
  if (unidad === 'docena') { cantidad = 12 * (cantidad === null ? 1 : cantidad); unidad = 'uds'; m = /^([\p{L}]+)\s+de\s+/u.exec(t); if (m && envase(m[1])) { unidad = envase(m[1]); t = t.slice(m[0].length); } }
  if (unidad) t = t.replace(/^(?:peque[nñ]|grand|median)[oae]s?\s+(?:de\s+)?/i, '');  // «1 frasco pequeño de especias»
  if (unidad === 'bricks' && /^huevos?\b/i.test(t)) unidad = 'paquetes';  // «1 cartón de huevos»
  if (unidad === 'paquetes' && /^leche\b/i.test(t)) unidad = 'bricks';  // «1 caja de leche»
  if (unidad === 'g') { cantidad = Math.max(0.1, Math.round((cantidad || 0) / 100) / 10); unidad = 'kg'; }
  if (unidad === 'l') unidad = '';  // los litros son envases: «2 litros de leche» son 2 bricks
  return { nombre: t.replace(/^de\s+/i, '').replace(/^[\s\-–·•*:.]+|[\s\-–·•*:.;]+$/g, '').replace(/\s+/g, ' '), cantidad, unidad };
}
function leerLista(texto) {
  const sale = [];
  const limpio = String(texto || '').replace(/\r/g, '\n').replace(/\*\*|__|`+/g, '')
    .replace(/(\d)\s*½/g, (_, n) => n + ',5')
    .replace(/\b(un |una |\d+ )?(kilo|litro|docena|botella|paquete)s? y medi[oa]\b/gi, (_, n, u) => (n && parseInt(n, 10) ? parseInt(n, 10) : 1) + ',5 ' + u)
    .replace(new RegExp('\\b(' + NUM + ') y medi[oa]\\b', 'giu'), (_, n) => numero(n) + ',5');
  for (let linea of limpio.split(/\n|;/)) {
    if (/:\s*$/.test(linea) || /^\s*#/.test(linea)) continue;  // un título: «Aquí tienes la lista:»
    linea = linea.replace(/^\s*(?:[-–•·*]|\d+[.)](?=\s))\s*/, '').replace(/\[[ x]\]/gi, '').replace(/[()]/g, ' ').replace(/\s*[:=]\s*/g, ' ').replace(/\s[x×]\s*(?=\d)/gi, ' ');
    // Comas (no las de «1,5»), puntos, «y» y «más» separan cosas; y un número en medio empieza otra: «dos yogures una lechuga».
    for (const parte of linea.split(/,(?!\d)|\.(?=\s|$)|\s+(?:y|e|m[aá]s)\s+/i)) {
      const trozos = parte.trim().split(new RegExp('\\s+(?=' + NUM + '(?:\\s|$|[a-z]{1,2}\\b))', 'iu'));
      let ultimo = null, suelto = null;
      for (const t of trozos) {
        const x = leerTrozo(t);
        if (!x.nombre) {  // solo una cantidad: es de lo anterior («leche 2») o de lo que viene («media» «docena de huevos»)
          if (ultimo && ultimo.cantidad === null && x.cantidad !== null) { ultimo.cantidad = x.cantidad; ultimo.unidad = x.unidad || ultimo.unidad; } else suelto = x;
          continue;
        }
        if (suelto && x.cantidad === null) { x.cantidad = suelto.cantidad; x.unidad = x.unidad || suelto.unidad; }
        suelto = null; ultimo = x; sale.push(x);
      }
    }
  }
  return sale.filter(x => /\p{L}{2}/u.test(x.nombre) && x.nombre.length <= 60).map(x => {
    const n = SINGULAR_DE[plano(x.nombre)] || x.nombre;
    return { nombre: mayus(n), categoria: adivinarCat(n), cantidad: Math.min(99, x.cantidad === null || !(x.cantidad > 0) ? 1 : x.cantidad), unidad: x.unidad || adivinarUnidad(n), dicha: x.cantidad !== null };
  });
}

/* ---------- De la ficha de Open Food Facts a algo que diría una persona ---------- */
const CAT_OFF = [[/frozen|ice-creams|congelad/, 'Congelados'], [/yogurt|dairies|milks|cheeses|eggs|butters|milk-substitutes|plant-based-milk/, 'Lácteos y huevos'], [/jams|honeys|biscuits|chocolate|sweet|cereals|breakfast|coffees|teas|cocoa|cakes|nuts|snacks|crisps|sugars/, 'Desayuno y dulces'],
  [/breads|pastries|viennoiseries/, 'Pan y bollería'], [/sauces|condiments|spices|olive-oils|vegetable-oils|vinegars|salts|mayonnaises|ketchup/, 'Salsas y especias'], [/canned|pickles|olives|preserves|soups|broths/, 'Conservas y botes'],
  [/seafood|fishes|salmons/, 'Pescado'], [/meats|hams|sausages|poultr|charcuter/, 'Carne y embutido'], [/pastas|rices|legumes|pulses|flours|noodles/, 'Pasta, arroz y legumbres'],
  [/beverages|waters|sodas|juices|beers|wines/, 'Bebidas'], [/fresh-vegetables|vegetables-based|salads|potatoes|tomatoes/, 'Verduras'], [/fresh-fruits|fruits-based|fruits/, 'Frutas']];
function deProducto(p) {
  const marcas = String(p.brands || '').split(',').map(x => x.trim()).filter(x => x.length > 1);
  let n = String(p.product_name_es || p.product_name || p.generic_name_es || '').replace(/\s+/g, ' ').trim();
  const entero = n;
  for (const m of marcas) n = n.replace(new RegExp('(^|\\s)' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|,|$)', 'ig'), ' ');
  n = n.replace(/(?:\d+\s?[x×]\s?)?\d+(?:[.,]\d+)?\s?(?:kg|gr?|mg|ml|cl|l|litros?|uds?|unidades|%\s*vol)\b\.?/gi, ' ').replace(/[®™]/g, '').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.\-–|/]+|[\s,.\-–|/]+$/g, '');
  if (!/\p{L}{3}/u.test(n)) n = entero;
  if (n === n.toUpperCase()) n = n.toLowerCase();
  if (n.length > 42) n = n.slice(0, 43).replace(/\s+\S*$/, '');
  if (!n) return null;
  n = mayus(n);
  const tags = (p.categories_tags || []).join(' '), porNombre = tipoDe(n), porFicha = (CAT_OFF.find(([rx]) => rx.test(tags)) || [])[1];
  const categoria = porFicha === 'Congelados' ? porFicha : porNombre ? porNombre[0] : porFicha || 'Otros';
  const unidad = porNombre ? porNombre[1] : { 'Bebidas': 'botellas', 'Lácteos y huevos': 'uds', 'Conservas y botes': 'botes', 'Salsas y especias': 'botes', 'Congelados': 'bolsas', 'Frutas': 'uds', 'Verduras': 'uds', 'Otros': 'uds' }[categoria] || 'paquetes';
  return { nombre: n, categoria, unidad };
}
if (typeof module !== 'undefined') module.exports = { leerLista, deProducto, coincide, adivinarCat, sitioDe };
