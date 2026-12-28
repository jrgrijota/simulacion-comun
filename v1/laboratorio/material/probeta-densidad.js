/*
 * ==============================================================
 *  Probeta graduada con menisco real (Densidad) ★ la mejor probeta
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Densidad de un sólido» (repo simulacion-practica-densidad, js/banco.js, fusionada el 2026-12-04, dibujo del boceto fable-confirmado)
 *  Llamada: LAB.probetaDensidad(svgOGrupo, opciones)
 *
 *  Probeta de vidrio de pie hexagonal, escala esmaltada (cap, ± y 20 °C), boca con
 *  pico y agua con MENISCO calculado (media luna fina y clara, aprobada por Juanra el
 *  2026-12-04). Puede llevar una muestra sumergida con burbujas y estar inclinada.
 *  (x, y): centro del pie, apoyado en la encimera.
 *  Opciones: cap (50 | 100 | 250 mL; 100), volumen (mL de agua; 0), inclinacion
 *  (grados; 0, la superficie sigue horizontal), muestra ({w, h, forma 0-2} en px:
 *  trozo apoyado en el fondo), burbujas ([{u, v, r}] pegadas a la muestra, u y v de
 *  0 a 1), escala, tema.
 *  Medidas: Ø interior 20/27/40 mm; altura según la capacidad (100 mL ≈ 440 px).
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

const perfil = (x, ya) => ya - RISE * Math.cosh((x - PX) / LAM) / Math.cosh(G.rIn / LAM);

// Muestras: trozos alargados, pintura ciruela mate. Base centrada en (x, y); w ancho, h alto.
function trozo(g, x, y, w, h, o = {}) {
    const gg = el('g', { transform: `translate(${x} ${y}) rotate(${o.ang || 0}) scale(${o.sx || 1} 1)` }, g);
    const v = [[0, .03, .05, .04], [.04, .0, .03, .06], [.02, .05, .0, .03]][o.forma || 0];
    const P = [[-w / 2 + w * v[0], 0], [-w / 2, -h * .22], [-w / 2 + w * .05, -h * .62], [-w / 2 + w * (.02 + v[1]), -h * .9], [-w * .2, -h], [w * .22, -h * (1 - v[2])], [w / 2 - w * .04, -h * .88], [w / 2, -h * .5], [w / 2 - w * v[3], -h * .12], [w / 2 - w * .1, 0]];
    const d = P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + 'Z';
    el('path', { d, fill: '#6b425c', stroke: '#6b425c', 'stroke-width': 3, 'stroke-linejoin': 'round' }, gg);
    const xr = w * .16;   // cara derecha en sombra, cara superior iluminada
    el('path', { d: `M${xr} ${-h * .9} L${P[5][0]} ${P[5][1]} L${P[6][0]} ${P[6][1]} L${P[7][0]} ${P[7][1]} L${P[8][0]} ${P[8][1]} L${P[9][0]} 0 L${xr + w * .03} 0 Z`, fill: '#4f2f44', opacity: .9, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: `M${P[3][0]} ${P[3][1]} L${P[4][0]} ${P[4][1]} L${P[5][0]} ${P[5][1]} L${xr} ${-h * .9} L${-w * .3} ${-h * .86} Z`, fill: '#9a6c8b' }, gg);
    el('path', { d: `M${P[1][0] + 1.5} ${P[1][1]} L${P[2][0] + 1.5} ${P[2][1]} L${P[3][0] + 1.5} ${P[3][1]}`, fill: 'none', stroke: '#8d6080', 'stroke-width': 1.6, opacity: .8, 'stroke-linecap': 'round' }, gg);
    if (o.borde) el('path', { d, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-linejoin': 'round' }, gg);
    // Gotas de agua pegadas (muestra recién sacada de la probeta)
    if (o.gotas) {
        [[-.28, .25], [.1, .55], [-.05, .8], [.3, .3]].slice(0, o.gotas).forEach(([u, vv]) => {
            const gx = u * w, gy = -vv * h;
            el('path', { d: `M${gx} ${gy - 4.5} C${gx + 3} ${gy - .5} ${gx + 3.4} ${gy + 3} ${gx} ${gy + 3.4} C${gx - 3.4} ${gy + 3} ${gx - 3} ${gy - .5} ${gx} ${gy - 4.5}Z`, fill: '#9fd0f2', stroke: '#e9f6ff', 'stroke-width': .8, opacity: .95 }, gg);
        });
    }
    return gg;
}

function dibujarProbeta() {
    const P = PAL, L = PX - G.rOut, R = PX + G.rOut, pieY = APOYO - 16, yb = G.yBoca, pw = G.pie;
    let g = capa.pie; vaciar(g);
    // pie hexagonal de vidrio
    const pie = `M${PX - pw} ${APOYO} L${PX - pw + 6} ${pieY + 3} Q${PX - pw + 8} ${pieY} ${PX - pw + 12} ${pieY} L${PX + pw - 12} ${pieY} Q${PX + pw - 8} ${pieY} ${PX + pw - 6} ${pieY + 3} L${PX + pw} ${APOYO} Z`;
    el('path', { d: pie, fill: '#dbe7ee', opacity: .92 }, g);
    el('path', { d: `M${PX - pw / 2} ${pieY} L${PX - pw / 2 - 3} ${APOYO} M${PX + pw / 2} ${pieY} L${PX + pw / 2 + 3} ${APOYO}`, stroke: '#9fb5c4' }, g);
    el('path', { d: `M${PX - pw / 2 + 2} ${pieY + 2} L${PX + pw / 2 - 2} ${pieY + 2} L${PX + pw / 2} ${APOYO - 2} L${PX - pw / 2} ${APOYO - 2} Z`, fill: '#fff', opacity: .45 }, g);
    el('path', { d: pie, fill: 'none', stroke: '#6f8a9c' }, g);
    el('line', { x1: PX - pw + 13, y1: pieY + 1.2, x2: PX + pw - 13, y2: pieY + 1.2, stroke: '#fff', 'stroke-width': 1.4 }, g);
    // fondo macizo
    el('path', { d: `M${L} ${pieY} L${L} ${Y0 - 4} L${R} ${Y0 - 4} L${R} ${pieY} Z`, fill: '#c4d6e2', opacity: .9 }, g);
    el('path', { d: `M${PX - G.rIn} ${Y0} Q${PX} ${Y0 + 7} ${PX + G.rIn} ${Y0}`, fill: 'none', stroke: '#f2f8fb', 'stroke-width': 1.4 }, g);

    g = capa.vidrio; vaciar(g);
    el('rect', { x: L, y: yb, width: 2 * G.rOut, height: pieY - yb, fill: 'url(#gVidrio)' }, g);
    el('line', { x1: L + .5, y1: yb, x2: L + .5, y2: pieY, stroke: P.vidrioBorde, 'stroke-width': 1.2 }, g);
    el('line', { x1: R - .5, y1: yb, x2: R - .5, y2: pieY, stroke: P.vidrioBorde, 'stroke-width': 1.2 }, g);
    // boca con pico
    const boca = `M${L} ${yb + 10} Q${L - 1} ${yb + 2} ${L - 10} ${yb - 6} L${R + 3} ${yb - 4} Q${R + 1} ${yb} ${R} ${yb + 8}`;
    el('path', { d: boca, fill: '#e9f1f6', opacity: .75 }, g);
    el('path', { d: boca, fill: 'none', stroke: P.vidrioBorde, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
    el('path', { d: `M${L - 8} ${yb - 5} L${R + 2} ${yb - 3.4}`, stroke: '#fff', 'stroke-width': 1.2 }, g);
    // escala esmaltada
    const p = G.p, estrecha = G.rIn < 24, xs = PX - G.rIn + 5, largo = estrecha ? [18, 12, 8] : [22, 15, 9];
    for (let v = p.div; v <= p.cap + 1e-6; v += p.div) {
        const y = yML(v), dec = v % p.etiqueta === 0, len = dec ? largo[0] : v % p.medio === 0 ? largo[1] : largo[2];
        el('line', { x1: xs, y1: y, x2: xs + len, y2: y, stroke: P.esmalte, 'stroke-width': dec ? 1.7 : 1.05 }, g);
        if (dec) txt(g, xs + len + 3, y + 5.4, String(v), { 'font-size': 15, 'font-weight': 700, fill: P.esmalte, 'letter-spacing': estrecha ? -.8 : -.4 });
    }
    el('line', { x1: xs, y1: yML(p.cap), x2: xs, y2: yML(p.div), stroke: P.esmalte, 'stroke-width': .9 }, g);
    const ls = estrecha ? -.9 : -.3;
    txt(g, PX + 1, yb + 30, p.cap + ' mL', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: P.esmalte, 'letter-spacing': ls });
    if (!estrecha) txt(g, PX + 1, yb + 49, '± ' + (i18n.lang === 'en' ? p.tol.replace(',', '.') : p.tol) + ' mL', { 'text-anchor': 'middle', 'font-size': 15, fill: P.esmalte, 'letter-spacing': ls });
    txt(g, PX + 1, yb + (estrecha ? 49 : 68), '20 °C', { 'text-anchor': 'middle', 'font-size': 15, fill: P.esmalte, 'letter-spacing': ls });
}

// Interior de la probeta: agua, menisco, muestra y burbujas (lo que cambia)
function renderInterior() {
    const g0 = capa.interior; vaciar(g0);
    capa.probeta.setAttribute('transform', E.tilt ? `rotate(${-E.tilt} ${PX - G.pie} ${APOYO})` : '');
    const gi = el('g', { 'clip-path': 'url(#cInt)' }, g0);
    const nivel = E.nivelVis, ya = yML(nivel), xa = PX - G.rIn, xb = PX + G.rIn;
    const tr = trozoEn('probeta');
    if (tr) {
        trozo(gi, tr.px, tr.py, tr.w, tr.h, { forma: tr.forma, ang: tr.ang, sx: 1.12 });   // sx: la probeta con agua hace de lente
    }
    if (nivel > 0.02) {
        if (E.tilt > 0.5) {
            // Probeta inclinada: la superficie sigue horizontal
            const k = Math.tan(E.tilt * Math.PI / 180);
            el('path', { d: `M${xa} ${ya - G.rIn * k} L${xb} ${ya + G.rIn * k} L${xb} ${Y0 + 4} L${xa} ${Y0 + 4} Z`, fill: 'url(#gAgua)' }, gi);
            el('line', { x1: xa, y1: ya - G.rIn * k, x2: xb, y2: ya + G.rIn * k, stroke: '#5d88ad', 'stroke-width': .8, opacity: .8 }, gi);
        } else {
            const onda = E.onda ? Math.sin(E.onda * 22) * E.onda * 2.2 : 0;
            const n = 60, yr = ya - RISE; let d = '';
            for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (perfil(x, ya) + onda * Math.sin((x - xa) / (xb - xa) * Math.PI * 2)).toFixed(1) + ' '; }
            const lg = defs.querySelector('#gMenP'); lg.setAttribute('y1', yr); lg.setAttribute('y2', ya);
            el('path', { d: d + `L${xb} ${Y0 + 4} L${xa} ${Y0 + 4} Z`, fill: 'url(#gAgua)' }, gi);               // agua por debajo del fondo del menisco
            el('path', { d: d + `L${xb} ${yr} L${xa} ${yr} Z`, fill: 'url(#gMenP)' }, gi);                          // banda del menisco
            el('line', { x1: xa, y1: yr, x2: xb, y2: yr, stroke: '#5d88ad', 'stroke-width': .6, opacity: .75 }, gi);   // línea de contacto con el vidrio: fina
            el('path', { d, fill: 'none', stroke: '#2c5c88', 'stroke-width': .9, opacity: .85, 'stroke-linecap': 'round' }, gi);   // fondo del menisco, un tono más oscuro
            const c1 = PX - G.rIn * .7, c2 = PX + G.rIn * .7;
            el('line', { x1: c1, y1: ya + 1.1, x2: c2, y2: ya + 1.1, stroke: '#f0f9ff', 'stroke-width': .5, opacity: .55, 'stroke-linecap': 'round' }, gi);   // reflejo tenue debajo
        }
    }
    // burbujas pegadas a la muestra (cuentan como volumen) y burbujas que suben al dar golpecitos
    const burbuja = (bx, by, r) => {
        el('circle', { cx: bx, cy: by, r, fill: '#f4fbff', opacity: .82, stroke: '#2c5c88', 'stroke-width': .9 }, gi);
        el('path', { d: `M${bx - r * .55} ${by - r * .15} A${r * .6} ${r * .6} 0 0 1 ${bx - r * .05} ${by - r * .6}`, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, gi);
    };
    if (tr) tr.burbujas.forEach(b => { const by = tr.py - b.v * tr.h; if (by >= ya + b.r) burbuja(tr.px + b.u * tr.w, by, b.r); });
    E.fx.forEach(f => { if (f.tipo === 'burbuja') burbuja(f.x, f.y, f.r); });
}


  // ---------- Envoltorio ----------

  LAB.probetaDensidad = function (padre, o) {
    o = o || {};
    if (o.tema) PAL = PALETAS[o.tema];
    var g = abrir(padre, o, PX, APOYO);
    geometria(PROBETAS[o.cap] ? o.cap : 100); gradientes();
    MUESTRA = o.muestra ? { px: PX, py: Y0, w: o.muestra.w || 30, h: o.muestra.h || 60, forma: o.muestra.forma || 0, ang: 0, burbujas: o.burbujas || [] } : null;
    E = { nivelVis: o.volumen || 0, tilt: o.inclinacion || 0, onda: 0, fx: [] };
    capa.probeta = el('g', {}, g);
    capa.pie = el('g', {}, capa.probeta); capa.interior = el('g', {}, capa.probeta); capa.vidrio = el('g', {}, capa.probeta);
    dibujarProbeta(); renderInterior();
    PAL = PALETAS.claro;
    return g;
  };


})();
