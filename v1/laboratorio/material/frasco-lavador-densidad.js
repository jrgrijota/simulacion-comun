/*
 * ==============================================================
 *  Frasco lavador de polietileno (Densidad)
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Densidad de un sólido» (repo simulacion-practica-densidad, js/banco.js, fusionada el 2026-12-04, dibujo del boceto fable-confirmado)
 *  Llamada: LAB.frascoLavadorDensidad(svgOGrupo, opciones)
 *
 *  Frasco lavador de 500 mL de polietileno con agua, etiqueta «AGUA destilada»,
 *  tapón de rosca azul y tubo de salida hacia la izquierda. 130 × 330 px.
 *  (x, y): centro de la base. La punta del tubo queda en (x − 92, y − 302).
 *  Opciones: cogible (false: si es true dibuja el contorno azul de «se puede coger»),
 *  escala, textos ({AGUA: 'WATER', destilada: 'distilled'}).
 *  Hay otra versión más trabajada en frasco-lavador-disolucion (★).
 *
 *  Escala del banco: 2 px = 1 mm (vista frontal ortográfica, luz desde
 *  arriba a la izquierda). «escala» multiplica todo el dibujo.
 *  El dibujo es una copia literal del código de la práctica: no se ha
 *  retocado. Solo cambia el envoltorio (opciones en vez del estado de
 *  la práctica). Cada llamada crea sus propios degradados con un
 *  prefijo único, así que se pueden dibujar varios en el mismo SVG.
 *  Devuelve el <g> creado (se puede mover con transform o borrar).
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  LAB._n = LAB._n || 0;
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var P = '', RAIZ = null, DEFS = null, MAPA = {};
  // el(): como en las prácticas, pero pone el prefijo de esta llamada a los id y a los url(#…)
  function el(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a) {
      var v = a[k];
      if (typeof v === 'string' && v.indexOf('url(#') >= 0) v = v.replace(/url\(#/g, 'url(#' + P);
      if (k === 'id') v = P + v;
      e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function $(s) { return RAIZ.querySelector(s.charAt(0) === '#' ? '#' + P + s.slice(1) : s); }
  function html(s) {
    var tmp = document.createElementNS(NS, 'svg'); tmp.innerHTML = s;
    tmp.querySelectorAll('[id]').forEach(function (n) { n.setAttribute('id', P + n.getAttribute('id')); });
    tmp.querySelectorAll('*').forEach(function (n) { ['fill', 'stroke', 'filter', 'clip-path'].forEach(function (at) { var v = n.getAttribute(at); if (v && v.indexOf('url(#') >= 0) n.setAttribute(at, v.replace(/url\(#/g, 'url(#' + P)); }); });
    while (tmp.firstChild) DEFS.appendChild(tmp.firstChild);
  }
  // «defs» y «dyn» de las prácticas apuntan a los <defs> de esta llamada
  var defs = { set innerHTML(s) { html(s); }, querySelector: function (s) { return $(s); }, appendChild: function (n) { return DEFS.appendChild(n); } };
  var dyn = defs;
  function fuera() { return document.createElementNS(NS, 'g'); }   // capa que no se ve (partes que no son de este material)
  var i18n = {
    lang: 'es',
    t: function (s, p) { s = MAPA[s] != null ? MAPA[s] : s; return p ? s.replace(/\{(\w+)\}/g, function (_, k) { return p[k]; }) : s; },
    num: function (n, d) { return n.toFixed(d).replace('.', ','); }
  };
  var _t = function (s, p) { return i18n.t(s, p); };
  function abrir(padre, o, ox, oy) {
    P = 'lab' + (++LAB._n) + '-'; MAPA = (o && o.textos) || {};
    var s = o.escala || 1, x = o.x || 0, y = o.y || 0;
    RAIZ = el('g', { 'class': 'material-lab', transform: 'translate(' + x + ' ' + y + ') scale(' + s + ') translate(' + (-ox) + ' ' + (-oy) + ')' }, padre);
    DEFS = el('defs', {}, RAIZ);
    return RAIZ;
  }
  function recortar(g, w, h) { var cp = el('clipPath', { id: 'cRecorte' }, DEFS); el('rect', { x: 0, y: 0, width: w, height: h }, cp); return el('g', { 'clip-path': 'url(#cRecorte)' }, g); }
  function quitarFoco(g) { g.querySelectorAll('.foco').forEach(function (n) { n.remove(); }); g.querySelectorAll('[tabindex]').forEach(function (n) { n.removeAttribute('tabindex'); n.removeAttribute('role'); }); }


  // ---------- Constantes y datos de la práctica ----------
let W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;   // K: px por mm
const PX = 612, Y0 = APOYO - 24;                                    // eje de la probeta y fondo interior
const LENTE = { x: 366, y: 204, r: 130, z: 5 };
const BANDEJA_X = 98;
const BAL = { x0: 196, w: 340, top: APOYO - 112 };
BAL.cx = BAL.x0 + BAL.w / 2;
BAL.platoY = BAL.top - 21;
const FRASCO_REPOSO = { x: 846, y: APOYO };
const PICO = { dx: -92, dy: -302 };          // punta del tubo respecto a la base del frasco
const INCLINACION = 22;                      // grados que se inclina la probeta
const RISE = 2.0 * K, LAM = 3.4 * K;         // menisco: subida en la pared y longitud capilar

// Colores del banco según el tema (el material no cambia: es el mismo laboratorio con otra luz)
const PALETAS = {
    claro: {
        pared: ['#f2f5f7', '#e5ebef', '#d7dfe5'], luz: .95, zocalo: '#cfd8de', zocaloOp: .35, zocaloLinea: '#ffffff',
        enc: ['#eef1f3', '#cdd5db'], canto: ['#6a7783', '#56636e', '#434f59'], cantoLinea: '#9aa6b0',
        mueble: ['#d6dde2', '#c6ced5'], junta: ['#aab4bd', '#e6ebee'], rotulo: '#14202b', guia: '#2a3742', carril: '#8a99a6',
        esmalte: '#14305c', vidrioBorde: '#4d6a7f', lenteFondo: '#eef2f5', lenteInt: '#f6f9fb', anillo: '#6f7f8c',
    },
    oscuro: {
        pared: ['#36434e', '#2c3842', '#232d36'], luz: .10, zocalo: '#161e25', zocaloOp: .5, zocaloLinea: '#4a5965',
        enc: ['#8a96a0', '#69757f'], canto: ['#2c363f', '#242d35', '#1b2229'], cantoLinea: '#4a5661',
        mueble: ['#2c3741', '#252f38'], junta: ['#1a222a', '#3a4651'], rotulo: '#f1f5f8', guia: '#dfe7ee', carril: '#9fb0bd',
        esmalte: '#eaf2fb', vidrioBorde: '#a9c1d2', lenteFondo: '#2b3742', lenteInt: '#33414d', anillo: '#9fb0bd',
    },
    contraste: {
        pared: ['#ffffff', '#ffffff', '#f4f6f8'], luz: 0, zocalo: '#d5dbe0', zocaloOp: .5, zocaloLinea: '#000000',
        enc: ['#e6eaed', '#c2cad1'], canto: ['#20282f', '#151b20', '#000000'], cantoLinea: '#000000',
        mueble: ['#eceff2', '#e2e6ea'], junta: ['#000000', '#ffffff'], rotulo: '#000000', guia: '#000000', carril: '#000000',
        esmalte: '#00143c', vidrioBorde: '#000000', lenteFondo: '#ffffff', lenteInt: '#ffffff', anillo: '#000000',
    },
};
let PAL = PALETAS.claro;

// Geometría de la probeta elegida
  let G = {};
function geometria(cap) {
    const p = PROBETAS[cap];
    const rIn = p.d / 2 * K;
    const ml = 1000 / (Math.PI * (p.d / 2) * (p.d / 2)) * K;      // px por mL
    const yTope = Y0 - cap * ml;
    G = {
        p, cap, rIn, rOut: rIn + 3.2, ml, yTope,
        yBoca: yTope - 95,
        ojoX: PX + rIn + 3.2 + 54,
        pie: Math.max(76, rIn + 3.2 + 44),
    };
    G.borde = cap + (yTope - G.yBoca - 6) / ml;                   // mL con los que el agua llega al borde
}
const yML = v => Y0 - v * G.ml;
const mlY = y => (Y0 - y) / G.ml;
const MATERIALES = [
  { id: 'pvc',      nombre: 'PVC',      rho: 1.40 },
  { id: 'magnesio', nombre: 'Magnesio', rho: 1.74 },
  { id: 'teflon',   nombre: 'Teflón',   rho: 2.20 },
  { id: 'aluminio', nombre: 'Aluminio', rho: 2.70 },
  { id: 'titanio',  nombre: 'Titanio',  rho: 4.51 },
  { id: 'hierro',   nombre: 'Hierro',   rho: 7.87 },
  { id: 'cobre',    nombre: 'Cobre',    rho: 8.96 },
  { id: 'plomo',    nombre: 'Plomo',    rho: 11.34 },
];

const PROBETAS = {
  50:  { cap: 50,  div: 1, medio: 5,  etiqueta: 10, d: 20, tol: '0,5', caudal: 6 },
  100: { cap: 100, div: 1, medio: 5,  etiqueta: 10, d: 27, tol: '1',   caudal: 10 },
  250: { cap: 250, div: 2, medio: 10, etiqueta: 20, d: 40, tol: '2',   caudal: 22 },
};

  var E = {}, capa = {}, MUESTRA = null;
  function trozoEn() { return MUESTRA; }
  function nombreMuestra() { return ''; }


  // ---------- Código de dibujo copiado de la práctica ----------

function gradientes() {
    const P = PAL;
    defs.innerHTML = `
<linearGradient id="gPared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.pared[0]}"/><stop offset=".7" stop-color="${P.pared[1]}"/><stop offset="1" stop-color="${P.pared[2]}"/></linearGradient>
<radialGradient id="gLuz" cx=".55" cy="-.2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity="${P.luz}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="gEnc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.enc[0]}"/><stop offset="1" stop-color="${P.enc[1]}"/></linearGradient>
<linearGradient id="gCanto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.canto[0]}"/><stop offset=".2" stop-color="${P.canto[1]}"/><stop offset="1" stop-color="${P.canto[2]}"/></linearGradient>
<linearGradient id="gMueble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.mueble[0]}"/><stop offset="1" stop-color="${P.mueble[1]}"/></linearGradient>
<linearGradient id="gCarc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".12" stop-color="#f1f4f6"/><stop offset=".7" stop-color="#e2e7eb"/><stop offset="1" stop-color="#c2cbd2"/></linearGradient>
<linearGradient id="gCarcLat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e9aa4" stop-opacity=".35"/><stop offset=".06" stop-color="#8e9aa4" stop-opacity="0"/><stop offset=".94" stop-color="#6f7c87" stop-opacity="0"/><stop offset="1" stop-color="#6f7c87" stop-opacity=".4"/></linearGradient>
<linearGradient id="gPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4651"/><stop offset="1" stop-color="#252d35"/></linearGradient>
<linearGradient id="gLCD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6dfd1"/><stop offset="1" stop-color="#bcc8b7"/></linearGradient>
<linearGradient id="gAcero" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9eaab4"/><stop offset=".18" stop-color="#e9eef1"/><stop offset=".34" stop-color="#fbfcfd"/><stop offset=".6" stop-color="#cfd7dd"/><stop offset=".85" stop-color="#e3e8ec"/><stop offset="1" stop-color="#96a2ad"/></linearGradient>
<linearGradient id="gAceroV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4b5964" stop-opacity=".35"/></linearGradient>
<linearGradient id="gTecla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset="1" stop-color="#d5dce2"/></linearGradient>
<linearGradient id="gVidrio" x1="0" y1="0" x2="1" y2="0">
 <stop offset="0" stop-color="#48657a" stop-opacity=".70"/><stop offset=".05" stop-color="#8fa9ba" stop-opacity=".40"/>
 <stop offset=".11" stop-color="#ffffff" stop-opacity=".10"/><stop offset=".17" stop-color="#ffffff" stop-opacity=".70"/>
 <stop offset=".23" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".78" stop-color="#eaf2f7" stop-opacity=".05"/>
 <stop offset=".88" stop-color="#ffffff" stop-opacity=".30"/><stop offset=".93" stop-color="#93abbb" stop-opacity=".35"/>
 <stop offset="1" stop-color="#405d72" stop-opacity=".75"/></linearGradient>
<linearGradient id="gAgua" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f67a8" stop-opacity=".78"/><stop offset=".14" stop-color="#5aa9e0" stop-opacity=".50"/><stop offset=".5" stop-color="#8ccbf2" stop-opacity=".38"/><stop offset=".86" stop-color="#4f9fd8" stop-opacity=".50"/><stop offset="1" stop-color="#1c5f9c" stop-opacity=".80"/></linearGradient>
<linearGradient id="gPE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c5ce"/><stop offset=".12" stop-color="#eef2f5"/><stop offset=".26" stop-color="#ffffff"/><stop offset=".62" stop-color="#eaeff3"/><stop offset=".88" stop-color="#d3dbe2"/><stop offset="1" stop-color="#a9b6c0"/></linearGradient>
<linearGradient id="gTapon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c5a94"/><stop offset=".3" stop-color="#3f8fd0"/><stop offset=".6" stop-color="#2a74b5"/><stop offset="1" stop-color="#174d80"/></linearGradient>
<linearGradient id="gBandeja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e0e5"/></linearGradient>
<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="fHoja" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx="1" dy="3" stdDeviation="3" flood-color="#1b2f40" flood-opacity=".18"/></filter>
<filter id="fLupa" x="-20%" y="-20%" width="140%" height="145%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#1b2f40" flood-opacity=".25"/></filter>
<filter id="fMano" x="-40%" y="-20%" width="180%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#1b2f40" flood-opacity=".28"/></filter>
<linearGradient id="gMenP" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6fb" stop-opacity=".55"/><stop offset=".45" stop-color="#b9d8ee" stop-opacity=".45"/><stop offset="1" stop-color="#5d94c2" stop-opacity=".55"/></linearGradient>
<linearGradient id="gMenL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6fb" stop-opacity=".55"/><stop offset=".45" stop-color="#b9d8ee" stop-opacity=".45"/><stop offset="1" stop-color="#5d94c2" stop-opacity=".55"/></linearGradient>
<clipPath id="cInt"><rect x="${PX - G.rIn}" y="${G.yBoca}" width="${2 * G.rIn}" height="${Y0 - G.yBoca + 3}"/></clipPath>
<clipPath id="cL"><circle cx="${LENTE.x}" cy="${LENTE.y}" r="${LENTE.r}"/></clipPath>
<clipPath id="cFr"><path d="${cuerpoFrasco()}"/></clipPath>`;
}

// ── Frasco lavador ─────────────────────────────────────────
function cuerpoFrasco() {
    const cx = 0, bw = 130, base = 0, bh = 236, ty = base - bh;
    return `M${cx - bw / 2 + 12} ${base} Q${cx - bw / 2} ${base} ${cx - bw / 2} ${base - 12} L${cx - bw / 2} ${ty + 44} Q${cx - bw / 2} ${ty + 18} ${cx - 34} ${ty + 8} Q${cx - 25} ${ty + 4} ${cx - 25} ${ty - 4} L${cx + 25} ${ty - 4} Q${cx + 25} ${ty + 4} ${cx + 34} ${ty + 8} Q${cx + bw / 2} ${ty + 18} ${cx + bw / 2} ${ty + 44} L${cx + bw / 2} ${base - 12} Q${cx + bw / 2} ${base} ${cx + bw / 2 - 12} ${base} Z`;
}

// Se dibuja con la base en (0, 0); la capa se traslada a donde esté el frasco
function dibujarFrasco() {
    const g0 = capa.frasco; vaciar(g0);
    const cx = 0, bw = 130, base = 0, bh = 236, ty = base - bh;
    g0.setAttribute('class', 'coger');
    g0.setAttribute('tabindex', 0);
    g0.setAttribute('role', 'button');
    el('rect', { class: 'foco', x: -100, y: ty - 92, width: 172, height: bh + 98, rx: 12, fill: 'none', stroke: '#005a80', 'stroke-width': 3 }, g0);
    const gs = el('g', { class: 'sombra-frasco' }, g0);
    el('ellipse', { cx, cy: 6, rx: (bw + 10) / 2, ry: 5, fill: '#1f2e3a', opacity: .28, filter: 'url(#fS)' }, gs);
    el('ellipse', { cx, cy: 1.5, rx: (bw + 10) / 2 * .9, ry: 1.6, fill: '#18232c', opacity: .3, filter: 'url(#fS2)' }, gs);
    const g = el('g', {}, g0);
    const cuerpo = cuerpoFrasco();
    el('path', { d: cuerpo, fill: 'url(#gPE)', opacity: .9 }, g);
    const gi = el('g', { 'clip-path': 'url(#cFr)' }, g), yw = base - bh * .62;
    el('rect', { x: cx - bw / 2, y: yw, width: bw, height: base - yw, fill: '#4f9bd6', opacity: .30 }, gi);
    el('rect', { x: cx - bw / 2, y: yw, width: 10, height: base - yw, fill: '#2b6ea8', opacity: .25 }, gi); el('rect', { x: cx + bw / 2 - 12, y: yw, width: 12, height: base - yw, fill: '#2b6ea8', opacity: .28 }, gi);
    el('path', { d: `M${cx - bw / 2} ${yw} Q${cx} ${yw + 3} ${cx + bw / 2} ${yw}`, fill: 'none', stroke: '#2f76b4', 'stroke-width': 1.4, opacity: .6 }, gi);
    el('line', { x1: cx + 3, y1: ty, x2: cx + 9, y2: base - 12, stroke: '#8fa2b1', 'stroke-width': 5, opacity: .33 }, gi);   // tubo interior
    el('rect', { x: cx - bw / 2 + 13, y: ty + 40, width: 7, height: bh - 64, rx: 3.5, fill: '#fff', opacity: .9 }, gi);
    el('rect', { x: cx + bw / 2 - 16, y: ty + 50, width: 2.5, height: bh - 90, rx: 1.2, fill: '#fff', opacity: .6 }, gi);
    el('path', { d: cuerpo, fill: 'none', stroke: '#8496a3', 'stroke-width': 1.1 }, g);
    // etiqueta impresa
    el('rect', { x: cx - 46, y: base - 150, width: 92, height: 62, rx: 3, fill: '#fff', stroke: '#1f5f9e', 'stroke-width': 1.6 }, g);
    el('rect', { x: cx - 46, y: base - 150, width: 92, height: 9, fill: '#1f5f9e' }, g);
    txt(g, cx, base - 119, i18n.t('AGUA'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1.2, fill: '#14305c' });
    txt(g, cx, base - 100, i18n.t('destilada'), { 'text-anchor': 'middle', 'font-size': 15, fill: '#14305c' });
    // tapón roscado
    el('rect', { x: cx - 29, y: ty - 34, width: 58, height: 32, rx: 4, fill: 'url(#gTapon)', stroke: '#123f6b' }, g);
    for (let i = 0; i < 9; i++) el('line', { x1: cx - 24 + i * 6, y1: ty - 31, x2: cx - 24 + i * 6, y2: ty - 5, stroke: '#0f3a63', opacity: .45 }, g);
    el('rect', { x: cx - 29, y: ty - 34, width: 58, height: 4, rx: 2, fill: '#7fb9ea', opacity: .7 }, g);
    // tubo de salida, hacia la probeta
    const tb = `M${cx} ${ty - 34} L${cx} ${ty - 70} Q${cx} ${ty - 86} ${cx - 16} ${ty - 84} L${cx - 70} ${ty - 72}`;
    el('path', { d: tb, fill: 'none', stroke: '#93a4b1', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
    el('path', { d: tb, fill: 'none', stroke: '#e9eef2', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
    el('path', { d: tb, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: .9 }, g);
    el('path', { d: `M${cx - 68} ${ty - 76.5} L${cx - 92} ${ty - 66} L${cx - 70} ${ty - 68} Z`, fill: '#e9eef2', stroke: '#93a4b1', 'stroke-linejoin': 'round' }, g);
    // contorno de «se puede coger» y zona cómoda para el dedo
    el('path', { d: cuerpo, fill: 'none', stroke: '#005a80', 'stroke-width': 1.6, opacity: .75 }, g);
    el('rect', { x: -96, y: ty - 90, width: 164, height: bh + 92, fill: 'transparent' }, g0);
}


  // ---------- Envoltorio ----------

  LAB.frascoLavadorDensidad = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, 0, 0);
    geometria(100); gradientes();
    capa.frasco = el('g', {}, g);
    dibujarFrasco();
    if (!o.cogible) capa.frasco.querySelectorAll('path[stroke="#005a80"]').forEach(function (n) { n.remove(); });
    capa.frasco.removeAttribute('class'); quitarFoco(g); capa.frasco.removeAttribute('tabindex'); capa.frasco.removeAttribute('role');
    return g;
  };


})();
