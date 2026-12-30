/* Neverapp · categorías y dibujos de los alimentos (ilustraciones propias, las de la Nevera al día) */
'use strict';
const CATS = ['Frutas', 'Verduras', 'Carne y embutido', 'Pescado', 'Lácteos y huevos', 'Bebidas', 'Salsas y especias', 'Conservas y botes',
  'Pasta, arroz y legumbres', 'Pan y bollería', 'Desayuno y dulces', 'Tápers y sobras', 'Congelados', 'Otros'];
const COLOR_CAT = { 'Frutas': '#F2A65A', 'Verduras': '#6FBF73', 'Carne y embutido': '#E08E7B', 'Pescado': '#7FB3D5', 'Lácteos y huevos': '#7FC3E0',
  'Bebidas': '#F0B34B', 'Salsas y especias': '#D0675A', 'Conservas y botes': '#C98F5A', 'Pasta, arroz y legumbres': '#E3BF55', 'Pan y bollería': '#DDB57A',
  'Desayuno y dulces': '#B88A6A', 'Tápers y sobras': '#9BB0BA', 'Congelados': '#6FA8DC', 'Otros': '#A9B9C2' };
const colorCat = c => COLOR_CAT[c] || COLOR_CAT.Otros;
const UNIDADES = ['uds', 'botellas', 'bricks', 'botes', 'paquetes', 'latas', 'bolsas', 'tarrinas', 'tápers', 'mallas', 'piezas', 'bandejas', 'kg'];
const SINGULAR = { botellas: 'botella', bricks: 'brick', botes: 'bote', paquetes: 'paquete', latas: 'lata', bolsas: 'bolsa', tarrinas: 'tarrina',
  'tápers': 'táper', mallas: 'malla', piezas: 'pieza', bandejas: 'bandeja', kg: 'kg' };
/* =====================================================================
   Los dibujos de los alimentos: ilustraciones propias, redondas, con
   trazo de tinta y colores suaves (viewBox 64×64, apoyadas abajo).
   ===================================================================== */
const TRAZO = 'stroke="#2B4250" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const lienzo = d => `<svg viewBox="0 0 64 64" aria-hidden="true"><g ${TRAZO}>${d}</g></svg>`;
const brillo = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4"/>`;  // reflejo de luz
const D = {
  leche: (c = '#5BB8D9') => `<path d="M26 9h12v6c0 3 5 6 5 11v27a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V26c0-5 5-8 5-11z" fill="#FFFFFF"/>
    <path d="M22.3 33h19.4v12H22.3z" fill="${c}" fill-opacity=".45" stroke="none"/><rect x="24.5" y="4.5" width="15" height="6" rx="2" fill="${c}"/>${brillo('M25.5 29v18')}`,
  huevos: () => `<ellipse cx="20" cy="35" rx="7.5" ry="9.5" fill="#FFF7EA"/><ellipse cx="44" cy="35" rx="7.5" ry="9.5" fill="#FFF7EA"/><ellipse cx="32" cy="32" rx="7.5" ry="9.5" fill="#FFF3E0"/>
    <path d="M7 40h50l-4.5 14.5a4 4 0 0 1-3.8 2.5H15.3a4 4 0 0 1-3.8-2.5z" fill="#E9D2AA"/><path d="M19.5 40v5M32 40v5M44.5 40v5" fill="none"/>${brillo('M28 28q1-3 3-4')}`,
  yogur: (c = '#F4A9B8') => `<path d="M19 24h26l-3 30a4 4 0 0 1-4 3.6H26a4 4 0 0 1-4-3.6z" fill="#FFFFFF"/>
    <path d="M21.4 37h21.2l-.8 9H22.2z" fill="${c}" fill-opacity=".55" stroke="none"/><rect x="15.5" y="18" width="33" height="7" rx="3" fill="${c}"/>`,
  queso: () => `<path d="M8 40 46 24l10 16z" fill="#FCE49A"/><path d="M8 40h48v12a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#F6CC55"/>
    <g fill="#E2A93A" stroke="none"><circle cx="19" cy="48" r="3"/><circle cx="34" cy="46" r="2.2"/><circle cx="46" cy="50" r="2.6"/></g><circle cx="40" cy="33.5" r="2" fill="#EBC064" stroke="none"/>`,
  mantequilla: () => `<rect x="10" y="30" width="44" height="24" rx="4" fill="#FCE7A2"/><path d="M10 38h44v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#FFFFFF"/>
    <path d="M18 46h16" fill="none" stroke="#5BB8D9"/>`,
  tomate: () => `<path d="M32 26c-11 0-17 6-17 15s7 16 17 16 17-7 17-16-6-15-17-15z" fill="#F07A63"/>
    <path d="M23 26l6 1 3-5 3 5 6-1-4 5-5-2-5 2z" fill="#7CC68B"/><path d="M32 22v-4" fill="none"/>${brillo('M21 38q2-5 7-6')}`,
  lechuga: () => `<path d="M12 44c-2-10 4-17 11-18 3-7 15-8 18 0 8 1 13 9 11 18-2 9-10 13-20 13S14 53 12 44z" fill="#9BD98F"/>
    <path d="M18 41c3 6 8 9 14 9s11-3 14-9" fill="#C6EDB7"/><path d="M32 30v20M24 36l8 6 8-6" fill="none"/>`,
  zanahoria: () => `<path d="M29 24c-5-6-6-11-3-14 4 3 5 8 5 14M33 24c1-7 4-12 9-12-1 6-4 10-7 12" fill="#8ACB88"/>
    <path d="M22 24h20l-8 31a2 2 0 0 1-4 0z" fill="#F4A259"/><path d="M26 32h5M28 41h4M29.5 49h3" fill="none"/>`,
  pimiento: (c = '#F07A63') => `<path d="M16 31c0-6 4-9 9-9 3 1 5 1 7 0 2 1 4 1 7 0 5 0 9 3 9 9 1 11-1 19-5 23-3 3-6 2-8 0-2 2-5 2-7 0-2 2-5 3-8 0-4-4-5-12-4-23z" fill="${c}"/>
    <path d="M27 21c3-3 7-3 10 0" fill="#7CC68B"/><path d="M32 20c0-4 1-7 4-8" fill="none"/>${brillo('M22 31c-1 6 0 12 2 16')}`,
  cebolla: (c = '#EED7A1') => `<path d="M32 18c1 6 6 9 11 13 7 6 7 16 0 22-3 3-7 4-11 4s-8-1-11-4c-7-6-7-16 0-22 5-4 10-7 11-13z" fill="${c}"/>
    <path d="M32 22c-5 9-6 22-3 34M32 22c5 9 6 22 3 34" fill="none" stroke-opacity=".5"/><path d="M32 18v-7M32 13l-3-3M32 13l3-3" fill="none"/>`,
  brocoli: (c = '#6FBF73') => `<path d="M27 42l-2 15h14l-2-15z" fill="#B5E3A1"/>
    <circle cx="21" cy="34" r="9" fill="${c}"/><circle cx="43" cy="34" r="9" fill="${c}"/><circle cx="32" cy="27" r="10.5" fill="${c}"/><circle cx="32" cy="39" r="8.5" fill="${c}"/>`,
  maiz: () => `<path d="M24 13c5-5 11-5 16 0 4 13 3 29-3 43H27c-6-14-7-30-3-43z" fill="#F7D35C"/>
    <path d="M27 21h10M26 29h12M26 37h12M27 45h10M32 14v40" fill="none" stroke-opacity=".3"/>
    <path d="M27 57C16 47 14 36 18 26c5 9 9 20 12 31z" fill="#9BD98F"/><path d="M37 57c11-10 13-21 9-31-5 9-9 20-12 31z" fill="#8ACB88"/>`,
  champinon: () => `<path d="M26 40l-1.5 16a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2L38 40z" fill="#FFF6E8"/><path d="M10 41c0-12 10-20 22-20s22 8 22 20z" fill="#E6C29A"/>
    <g fill="#F7E6CF" stroke="none"><circle cx="24" cy="31" r="2.2"/><circle cx="38" cy="29" r="2.8"/></g>`,
  patata: () => `<path d="M13 43c-2-9 4-15 12-16 7-2 14-3 21 1 8 4 9 12 5 19-5 8-14 10-23 9-8-1-13-6-15-13z" fill="#DDB57A"/>
    <g fill="#A67C46" stroke="none"><circle cx="24" cy="40" r="1.4"/><circle cx="36" cy="36" r="1.4"/><circle cx="41" cy="47" r="1.4"/></g>`,
  pepino: (c = '#7FBF6A') => `<g transform="rotate(-24 32 42)"><rect x="9" y="34" width="46" height="16" rx="8" fill="${c}"/><path d="M18 40h8M30 44h8M40 39h6" fill="none" stroke-opacity=".35"/></g>`,
  verdura: () => `<path d="M30 56C16 46 14 33 16 19c10 7 15 21 16 37z" fill="#8ACB88"/><path d="M32 56c-3-15-1-30 8-42 8 13 6 29-6 42z" fill="#6FBF73"/>
    <path d="M34 56c7-8 12-16 18-25 2 12-4 21-16 26z" fill="#A7DB95"/><rect x="24.5" y="47" width="15" height="6" rx="2.5" fill="#F07A63"/>`,
  manzana: (c = '#EE6B5E') => `<path d="M32 27c-6-5-14-5-18 1-5 7-4 18 2 25 4 5 10 6 16 3 6 3 12 2 16-3 6-7 7-18 2-25-4-6-12-6-18-1z" fill="${c}"/>
    <path d="M32 27c0-5 1-9 4-12" fill="none"/><path d="M35 19c3-5 8-6 11-3-3 4-7 5-11 3z" fill="#7CC68B"/>${brillo('M20 34c-2 5-1 10 1 13')}`,
  naranja: () => `<circle cx="32" cy="40" r="17" fill="#F7A440"/><path d="M32 23c2-5 7-7 11-5-2 5-7 6-11 5z" fill="#7CC68B"/>
    <g fill="#E58A25" stroke="none"><circle cx="26" cy="38" r="1"/><circle cx="38" cy="44" r="1"/><circle cx="33" cy="50" r="1"/><circle cx="40" cy="34" r="1"/></g>${brillo('M21 38q2-6 8-8')}`,
  limon: (c = '#F7DC5C') => `<path d="M9 40l4-2c3-9 10-13 19-13s16 4 19 13l4 2-4 2c-3 9-10 13-19 13s-16-4-19-13z" fill="${c}"/>${brillo('M20 36q4-5 10-6')}`,
  platano: () => `<path d="M14 26c2 18 14 28 30 28 6 0 10-2 12-6-14 2-26-6-32-22z" fill="#F7D35C"/><path d="M14 26l-1-6 6-1 1 5z" fill="#B8935A"/>
    <path d="M22 33c5 8 13 13 24 15" fill="none" stroke-opacity=".3"/>`,
  fresa: () => `<path d="M32 58C19 49 15 39 16 31c1-5 5-7 9-7h14c4 0 8 2 9 7 1 8-3 18-16 27z" fill="#EF6F6C"/><path d="M22 25l5-6 5 4 5-4 5 6-5 2-5-2-5 2z" fill="#7CC68B"/>
    <g fill="#FFE28A" stroke="none"><ellipse cx="25" cy="34" rx="1.2" ry="1.8"/><ellipse cx="33" cy="38" rx="1.2" ry="1.8"/><ellipse cx="40" cy="33" rx="1.2" ry="1.8"/><ellipse cx="29" cy="45" rx="1.2" ry="1.8"/><ellipse cx="37" cy="47" rx="1.2" ry="1.8"/></g>`,
  uvas: (c = '#A57BC4') => `<path d="M32 20v-6" fill="none"/><path d="M33 16c4-4 9-4 12-1-4 4-8 4-12 1z" fill="#7CC68B"/>
    <g fill="${c}"><circle cx="25" cy="27" r="6"/><circle cx="39" cy="27" r="6"/><circle cx="19" cy="37" r="6"/><circle cx="32" cy="36" r="6"/><circle cx="45" cy="37" r="6"/><circle cx="25" cy="46" r="6"/><circle cx="39" cy="46" r="6"/><circle cx="32" cy="54" r="5.5"/></g>`,
  pera: (c = '#C9DE73') => `<path d="M32 19c-5 1-7 6-7 11-7 4-11 11-9 18 2 7 8 10 16 10s14-3 16-10c2-7-2-14-9-18 0-5-2-10-7-11z" fill="${c}"/>
    <path d="M32 19c0-4 1-6 3-8" fill="none"/><path d="M35 14c3-3 7-3 9 0-3 3-6 3-9 0z" fill="#7CC68B"/>${brillo('M22 40c-1 4 0 8 2 10')}`,
  carne: () => `<path d="M10 40c-1-9 6-14 13-14 8-3 17-3 24 2 8 5 9 13 6 19-4 7-11 9-19 8-8 1-16-1-20-6-3-3-4-6-4-9z" fill="#EF8A86"/>
    <path d="M17 40c0-6 5-9 11-9 6-2 13-1 18 3" fill="none" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="3"/><circle cx="40" cy="43" r="4.5" fill="#FFF3EE"/>`,
  pollo: () => `<path d="M28 45L19 55" fill="none" stroke-width="7.4"/><path d="M28 45L19 55" fill="none" stroke="#FFF6E8" stroke-width="3.2"/>
    <circle cx="16.5" cy="53.5" r="3.4" fill="#FFF6E8"/><circle cx="20.5" cy="57.5" r="3.4" fill="#FFF6E8"/>
    <path d="M25 46c-9-3-13-12-9-20 4-8 14-11 22-6 7 4 9 13 5 20-3 5-9 7-14 7z" fill="#E9B477"/>${brillo('M22 28q4-5 10-4')}`,
  embutido: (c = '#F4A3A3') => `<rect x="8" y="28" width="48" height="27" rx="6" fill="#EEF7FA"/>
    <path d="M13 50c3-9 9-13 14-10 4-6 12-6 15 0 4-2 9 1 9 10z" fill="${c}"/><path d="M19 46c2-3 5-4 8-3M34 43c2-2 5-2 7 0" fill="none" stroke="#fff" stroke-opacity=".85"/>
    <rect x="20" y="22" width="24" height="9" rx="2.5" fill="#FFFFFF"/>`,
  pescado: () => `<path d="M50 40l9-8v16z" fill="#8FC1DE"/><path d="M7 40c6-9 15-13 25-13 9 0 15 5 19 13-4 8-10 13-19 13-10 0-19-4-25-13z" fill="#A9D2EA"/>
    <circle cx="17" cy="38" r="2" fill="#2B4250" stroke="none"/><path d="M26 34c2 4 2 8 0 12" fill="none"/>${brillo('M31 32q8-1 13 4')}`,
  zumo: (c = '#F7A440') => `<path d="M41 13l5-8" fill="none" stroke-width="3"/><path d="M19 21l5-8h16l5 8z" fill="#FFE0B5"/>
    <rect x="19" y="21" width="26" height="37" rx="3" fill="${c}"/><circle cx="32" cy="40" r="7" fill="#FFE07A"/><path d="M32 33v14M25 40h14" fill="none" stroke-opacity=".45"/>`,
  agua: () => `<path d="M27 9h10v5c5 3 7 7 7 12v28a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V26c0-5 2-9 7-12z" fill="#D7F1FB"/>
    <path d="M21.3 33h21.4v11H21.3z" fill="#7FC9E6" stroke="none"/><rect x="26" y="4.5" width="12" height="5.5" rx="1.5" fill="#5BB8D9"/>${brillo('M24.5 27v24')}`,
  lata: (c = '#E8604C') => `<rect x="20" y="16" width="24" height="42" rx="4" fill="${c}"/><path d="M20 22h24M20 52h24" fill="none"/>
    <rect x="23.5" y="30" width="17" height="13" rx="2" fill="#FFFFFF" fill-opacity=".85" stroke="none"/>`,
  latita: () => `<path d="M10 39v9c0 4 10 7 22 7s22-3 22-7v-9" fill="#C9D6DC"/><path d="M10 45c0 4 10 7 22 7s22-3 22-7" fill="none" stroke="#5BB8D9" stroke-width="3.2"/>
    <path d="M10 48c0 4 10 7 22 7s22-3 22-7" fill="none"/><ellipse cx="32" cy="39" rx="22" ry="7" fill="#E6EEF1"/><path d="M25 38h14" fill="none"/>`,
  brick: (c = '#F2C94C') => `<path d="M36 13v-6" fill="none"/><path d="M20 22l4-9h16l4 9z" fill="#FFFFFF"/>
    <rect x="20" y="22" width="24" height="36" rx="2.5" fill="${c}"/><rect x="23.5" y="32" width="17" height="14" rx="2" fill="#FFFDF5" stroke="none"/>`,
  vino: () => `<path d="M28 6h8v14c5 4 8 8 8 14v21a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3V34c0-6 3-10 8-14z" fill="#8E4A63"/>
    <rect x="23" y="38" width="18" height="12" rx="2" fill="#FFF3E2" stroke="none"/>`,
  aceite: (c = '#D8C35A') => `<path d="M28 6h8v12c5 4 8 8 8 14v23a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3V32c0-6 3-10 8-14z" fill="${c}"/>
    <rect x="23" y="36" width="18" height="13" rx="2" fill="#FFFDF5" stroke="none"/><path d="M27 42.5h10" fill="none" stroke="#6FBF73" stroke-width="2.6"/>${brillo('M24.5 26v4')}`,
  salsa: (c = '#E8604C') => `<path d="M28.5 6h7l2 9h-11z" fill="#FFFFFF"/>
    <path d="M23 15h18c2 0 3 1 3 3l1 35a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5l1-35c0-2 1-3 3-3z" fill="${c}"/>
    <rect x="24" y="30" width="16" height="13" rx="2" fill="#FFFFFF" fill-opacity=".85" stroke="none"/>`,
  bote: (c = '#E8606E', tapa = '#F7D35C') => `<rect x="18" y="12" width="28" height="8" rx="2.5" fill="${tapa}"/>
    <path d="M19 20h26c2 0 3 1 3 3v29a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V23c0-2 1-3 3-3z" fill="${c}"/>
    <rect x="21" y="31" width="22" height="14" rx="2.5" fill="#FFFDF5" stroke="none"/><path d="M25 38h14" fill="none" stroke-opacity=".35"/>`,
  tarrina: (c = '#FFF7EA', tapa = '#9FD3EA') => `<path d="M13 34h38l-3 19a4 4 0 0 1-4 3.5H20a4 4 0 0 1-4-3.5z" fill="${c}"/>
    <rect x="10.5" y="27.5" width="43" height="7.5" rx="3.5" fill="${tapa}"/>`,
  taper: (c = '#F2B279') => `<rect x="8" y="29" width="48" height="27" rx="6" fill="#F2FAFC"/>
    <path d="M12 50c3-6 8-8 12-5 4-6 11-6 15 0 4-3 9-1 13 3v1a3 3 0 0 1-3 3H15a3 3 0 0 1-3-2z" fill="${c}" stroke="none"/>
    <rect x="8" y="29" width="48" height="27" rx="6" fill="none"/><rect x="6" y="23" width="52" height="8" rx="3.5" fill="#7FD6B0"/>`,
  pan: () => `<path d="M10 38c0-9 6-14 14-14 2-3 6-3 8 0 2-3 6-3 8 0 8 0 14 5 14 14v14a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#E8B878"/>
    <path d="M22 31l4 6M31 29l4 6M40 31l4 6" fill="none"/>${brillo('M15 40v8')}`,
  paquete: (c = '#F2C94C', punto = '#E3A93A') => `<path d="M16 15l2-7h28l2 7" fill="${c}"/><path d="M16 15h32l-2 43H18z" fill="${c}"/>
    <rect x="22" y="27" width="20" height="17" rx="3.5" fill="#FFF8EA"/>
    <g fill="${punto}" stroke="none"><circle cx="27" cy="32" r="1.7"/><circle cx="33" cy="36" r="1.7"/><circle cx="38" cy="31.5" r="1.7"/><circle cx="28.5" cy="39.5" r="1.7"/><circle cx="37" cy="39.5" r="1.7"/></g>`,
  especia: (c = '#C9874A') => `<rect x="22" y="17" width="20" height="9" rx="2" fill="#B9C4C9"/><path d="M22 21.5h20" fill="none" stroke-opacity=".3"/>
    <rect x="20" y="26" width="24" height="32" rx="5" fill="${c}"/><rect x="23" y="35" width="18" height="11" rx="2" fill="#FFFDF5" stroke="none"/>`,
  congelado: () => `<rect x="10" y="22" width="44" height="34" rx="5" fill="#DDEFF9"/><path d="M32 30v18M24 34l16 10M40 34L24 44" fill="none" stroke="#5BB8D9"/>`,
  generico: () => `<path d="M17 22l4-8h22l4 8" fill="#F2DFBF"/><path d="M17 22h30l-2 36H19z" fill="#E7CFA6"/><path d="M26 30c0 4 3 6 6 6s6-2 6-6" fill="none"/>`
};
// Del nombre al dibujo: [patrón, dibujo, color]. Va de lo más concreto a lo más general.
// Los nombres cortos llevan \b: sin él, «plátano» es una lata, «aguacate» es agua, «espinaca» es piña, «repollo» es pollo y «chocolate» es cola.
const REGLAS_DIBUJO = [
  [/zumo|smoothie/, 'zumo', n => D.zumo(/pina|manzana|melocoton/.test(n) ? '#F7D35C' : '#F7A440')],
  [/tomate frito|tomate triturado|pisto|salsa de tomate/, 'bote', () => D.bote('#E8604C', '#F2C94C')],
  [/en polvo|pimenton|oregano|comino|curry|cayena|chipotle|canela|pimienta|especia|nuez moscada|laurel|tomillo|curcuma/, 'especia',
    n => D.especia(/cayena|pimenton|chipotle/.test(n) ? '#D9533A' : /curry|curcuma/.test(n) ? '#E6B437' : /ajo/.test(n) ? '#F3E6CF' : /oregano|laurel|tomillo/.test(n) ? '#8ACB88' : '#C9874A')],
  [/ketchup|mostaza|mayonesa|soja|alioli|barbacoa|vinagreta|salsa/, 'salsa',
    n => D.salsa(/mostaza/.test(n) ? '#F2C94C' : /mayonesa|alioli/.test(n) ? '#FFF1C9' : /soja|barbacoa/.test(n) ? '#9A6440' : '#E8604C')],
  [/aceite|vinagre/, 'aceite', n => D.aceite(/vinagre/.test(n) ? '#C98F7A' : '#D8C35A')],
  [/mermelada|confitura|miel|pepinillo|aceituna|encurtido|crema de cacao|alcaparra|garbanzos? cocid|alubias? cocid|lentejas? cocid|\btarros?\b|\bbotes?\b/, 'bote',
    n => /pepinillo|aceituna|alcaparra|encurtido/.test(n) ? D.bote('#A5C96A', '#5E9E5E') : /miel/.test(n) ? D.bote('#F2B33D', '#C9874A')
      : /cacao/.test(n) ? D.bote('#8A5A3C', '#F2C94C') : /garbanzo|alubia|lenteja/.test(n) ? D.bote('#EBC98F', '#C9874A') : D.bote('#E8606E', '#F7D35C')],
  [/caldo|crema de|sopa|gazpacho|salmorejo|bechamel/, 'brick', n => D.brick(/gazpacho|salmorejo|tomate/.test(n) ? '#E8604C' : /verdura|calabacin/.test(n) ? '#8ACB88' : '#F2C94C')],
  [/atun|sardina|mejillon|berberecho|caballa|bonito|anchoa|\blatas?\b(?!.*(cerveza|refresco|cola))|maiz dulce/, 'latita', () => D.latita()],
  [/huevo/, 'huevos', () => D.huevos()],
  [/yogur|kefir|natilla|flan|postre|cuajada/, 'yogur', n => D.yogur(/griego/.test(n) ? '#5BB8D9' : /natural/.test(n) ? '#9FD3EA' : /limon/.test(n) ? '#F2DC6B' : '#F4A9B8')],
  [/hummus|queso crema|guacamole|\bnata\b|requeson|tarrina|pate/, 'tarrina',
    n => D.tarrina(/hummus/.test(n) ? '#F2DDB6' : /guacamole/.test(n) ? '#B9DB8A' : '#FFF7EA', /hummus|guacamole/.test(n) ? '#B7DFA3' : '#9FD3EA')],
  [/batido/, 'leche', n => D.leche(/chocolate|cacao/.test(n) ? '#A87B5D' : '#F4A9B8')],
  [/leche|bebida de (avena|soja|almendra|arroz)/, 'leche', () => D.leche('#5BB8D9')],
  [/mantequilla|margarina/, 'mantequilla', () => D.mantequilla()],
  [/queso.*loncha|loncha.*queso/, 'embutido', () => D.embutido('#F6CC55')],
  [/queso|mozzarella|parmesano|burrata|feta/, 'queso', () => D.queso()],
  [/\bpan\b|baguette|barra de|tostada|bollo|croissant|brioche|picos/, 'pan', () => D.pan()],
  [/\bpollos?\b|muslo|alita|pechuga|contramuslo/, 'pollo', () => D.pollo()],
  [/bacon|beicon|jamon|pavo|chorizo|salchichon|embutido|fiambre|mortadela|salami|fuet|panceta/, 'embutido',
    n => D.embutido(/pavo/.test(n) ? '#F6C6B6' : /chorizo|salchichon/.test(n) ? '#D9604C' : '#F4A3A3')],
  [/ternera|cerdo|filete|carne|chuleta|hamburguesa|cordero|solomillo|picada|costilla|salchicha|\blomos?\b|albondiga|morcilla|conejo/, 'carne', () => D.carne()],
  [/merluza|salmon|pescado|bacalao|gamba|langostino|calamar|dorada|lubina|sepia|\brape\b|pulpo|boqueron|surimi/, 'pescado', () => D.pescado()],
  [/\baguas?\b/, 'agua', () => D.agua()],
  [/cerveza/, 'lata', () => D.lata('#F2C45A')],
  [/refresco|\bcolas?\b(?! ?cao)|fanta|tonica|gaseosa|naranjada|limonada/, 'lata', () => D.lata('#E8604C')],
  [/vino|cava|sidra/, 'vino', () => D.vino()],
  [/manzana/, 'manzana', n => D.manzana(/verde/.test(n) ? '#A5D46A' : '#EE6B5E')],
  [/naranja|mandarina/, 'naranja', () => D.naranja()],
  [/limon/, 'limon', () => D.limon('#F7DC5C')],
  [/\blima/, 'limon', () => D.limon('#A5D46A')],
  [/platano|banana/, 'platano', () => D.platano()],
  [/fresa|freson|frambuesa/, 'fresa', () => D.fresa()],
  [/\buva|arandano|cereza|grosella|mora\b|moras\b/, 'uvas', n => D.uvas(/arandano/.test(n) ? '#6C7FC4' : /cereza|grosella/.test(n) ? '#E0475B' : '#A57BC4')],
  [/\bperas?\b|melocoton|kiwi|ciruela|mango|\bpinas?\b|melon|sandia|aguacate|nectarina|albaricoque|granada|\bhigos?\b|pomelo|papaya|\bcocos?\b|\bdatil/, 'pera',
    n => D.pera(/aguacate|kiwi/.test(n) ? '#9CCB6B' : /melocoton|mango|albaricoque|nectarina/.test(n) ? '#F6B26B' : '#C9DE73')],
  [/tomate/, 'tomate', () => D.tomate()],
  [/lechuga|ensalada|canonigo|rucula|espinaca|\bcol\b|repollo|lombarda|escarola/, 'lechuga', () => D.lechuga()],
  [/zanahoria/, 'zanahoria', () => D.zanahoria()],
  [/pimiento/, 'pimiento', n => D.pimiento(/verde/.test(n) ? '#8ACB88' : /amarillo/.test(n) ? '#F7D35C' : /naranja/.test(n) ? '#F4A259' : '#F07A63')],
  [/cebolla|cebolleta|chalota/, 'cebolla', n => D.cebolla(/morada|roja/.test(n) ? '#B98AC9' : '#EED7A1')],
  [/\bajos?\b/, 'cebolla', () => D.cebolla('#F5EBDD')],
  [/brocoli|coliflor|romanesco/, 'brocoli', n => D.brocoli(/coliflor/.test(n) ? '#F3EBD8' : '#6FBF73')],
  [/maiz|mazorca/, 'maiz', () => D.maiz()],
  [/champinon|seta/, 'champinon', () => D.champinon()],
  [/patata|boniato/, 'patata', () => D.patata()],
  [/pepino|calabacin|berenjena/, 'pepino', n => D.pepino(/berenjena/.test(n) ? '#7E5A9B' : /calabacin/.test(n) ? '#5E9E5E' : '#7FBF6A')],
  [/judia|puerro|esparrago|apio|acelga|guisante|\bhabas?\b|cebollino|perejil|cilantro|albahaca|calabaza|alcachofa|remolacha|\brabano|jengibre/, 'verdura', () => D.verdura()],
  [/galleta/, 'paquete', () => D.paquete('#D9A066', '#B9783F')],
  [/cafe/, 'paquete', () => D.paquete('#8A5A3C', '#5A3A24')],
  [/azucar|harina|\bsal\b/, 'paquete', () => D.paquete('#F3EEE6', '#C9C1B5')],
  [/cereal|muesli|avena/, 'paquete', () => D.paquete('#F2C94C', '#C98F5A')],
  [/arroz/, 'paquete', () => D.paquete('#FFFFFF', '#D8D2C4')],
  [/lenteja|garbanzo|alubia|judion/, 'paquete', () => D.paquete('#E6C08A', '#9A6440')],
  [/\bpasta\b(?! de dientes)|macarron|espagueti|fideo|tallarin|cuscus|quinoa/, 'paquete', () => D.paquete('#F2C94C', '#E3A93A')],
  [/chocolat|cacao|bizcocho|magdalena|turron/, 'paquete', () => D.paquete('#A87B5D', '#5A3A24')],
  [/helado|congelad/, 'congelado', () => D.congelado()]
];
const POR_CATEGORIA = { 'Frutas': ['pera', () => D.pera()], 'Verduras': ['verdura', () => D.verdura()], 'Carne y embutido': ['carne', () => D.carne()],
  'Pescado': ['pescado', () => D.pescado()], 'Lácteos y huevos': ['leche', () => D.leche()], 'Bebidas': ['agua', () => D.agua()],
  'Salsas y especias': ['salsa', () => D.salsa()], 'Conservas y botes': ['bote', () => D.bote('#E9B872', '#C9874A')],
  'Pasta, arroz y legumbres': ['paquete', () => D.paquete()], 'Pan y bollería': ['pan', () => D.pan()], 'Desayuno y dulces': ['paquete', () => D.paquete('#D9A066', '#8A5A3C')],
  'Tápers y sobras': ['taper', () => D.taper()], 'Congelados': ['congelado', () => D.congelado()], 'Otros': ['generico', () => D.generico()] };
// Los que se pueden dibujar varias veces (dos tomates, tres latas…)
const CONTABLES = new Set(['tomate', 'manzana', 'naranja', 'limon', 'pera', 'pimiento', 'cebolla', 'patata', 'yogur', 'lata', 'latita', 'salsa', 'bote', 'especia', 'brick',
  'agua', 'leche', 'zumo', 'platano', 'maiz', 'fresa', 'aceite', 'vino', 'pollo', 'pepino', 'brocoli', 'zanahoria', 'lechuga']);
const memoDibujos = new Map();
function dibujoDe(nombre, categoria) {
  const clave = nombre + '|' + categoria;
  if (memoDibujos.has(clave)) return memoDibujos.get(clave);
  const n = plano(nombre);
  let tipo, dentro;
  if (categoria === 'Tápers y sobras') {   // un táper es un táper, aunque lleve piña
    tipo = 'taper';
    dentro = D.taper(/pina|maiz|tortilla|pasta|arroz amarillo|paella/.test(n) ? '#F7D35C' : /guisante|verdura|espinaca|brocoli|pesto/.test(n) ? '#8ACB88'
      : /tomate|lenteja|chili|carne|albondiga/.test(n) ? '#E58A6E' : /arroz|pure|coliflor/.test(n) ? '#FFF3D9' : '#F2B279');
  } else if (categoria === 'Congelados') { tipo = 'congelado'; dentro = D.congelado(); }
  else {
    const r = REGLAS_DIBUJO.find(([rx]) => rx.test(n));
    if (r) { tipo = r[1]; dentro = r[2](n); }
    else { const c = POR_CATEGORIA[catDe(categoria, nombre)]; tipo = c[0]; dentro = c[1](); }
  }
  const d = { svg: lienzo(dentro), tipo, contable: CONTABLES.has(tipo) };
  memoDibujos.set(clave, d);
  return d;
}
