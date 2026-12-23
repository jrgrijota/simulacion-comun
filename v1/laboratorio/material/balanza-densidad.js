/*
 * ==============================================================
 *  Balanza electrónica de 0,1 g (Densidad)
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Densidad de un sólido» (repo simulacion-practica-densidad, js/banco.js, fusionada el 2026-12-04, dibujo del boceto fable-confirmado)
 *  Llamada: LAB.balanzaDensidad(svgOGrupo, opciones)
 *
 *  Balanza de laboratorio de carcasa blanca con pantalla LCD de 7 segmentos,
 *  teclas ON y TARA, nivel de burbuja y plato de acero de 104 mm. 340 × 133 px.
 *  (x, y): centro de la base, apoyada en la encimera.
 *  Opciones: lectura (número en g, 0), encendida (true), estable (true: punto de
 *  estabilidad), tarada (false: muestra «→0←» si la lectura es 0), escala, tema
 *  ('claro' | 'oscuro' | 'contraste'), textos ({'Máx 600 g': 'Máx 200 g'}).
 *  El plato queda a y − 133: pon ahí lo que se pesa.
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

// ── Piezas comunes ─────────────────────────────────────────
function sombra(g, cx, w, op = .3) {
    el('ellipse', { cx, cy: APOYO + 6, rx: w / 2, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, g);
    el('ellipse', { cx, cy: APOYO + 1.5, rx: w / 2 * .9, ry: 1.6, fill: '#18232c', opacity: op * 1.1, filter: 'url(#fS2)' }, g);
}

const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };

function sieteSeg(g, x, y, ch, w, h, t, coma) {
    const q = t / 2, m = h / 2, sk = .10, g1 = 1.5;
    const Hs = (x1, x2, yc) => [[x1, yc], [x1 + q, yc - q], [x2 - q, yc - q], [x2, yc], [x2 - q, yc + q], [x1 + q, yc + q]];
    const Vs = (xc, y1, y2) => [[xc, y1], [xc + q, y1 + q], [xc + q, y2 - q], [xc, y2], [xc - q, y2 - q], [xc - q, y1 + q]];
    const seg = { a: Hs(q + g1, w - q - g1, q), g: Hs(q + g1, w - q - g1, m), d: Hs(q + g1, w - q - g1, h - q), f: Vs(q, q + g1, m - g1), b: Vs(w - q, q + g1, m - g1), e: Vs(q, m + g1, h - q - g1), c: Vs(w - q, m + g1, h - q - g1) };
    for (let i = 0; i < 4; i++) {
        const dx = x + i * (w + 9) + (i === 3 ? 9 : 0);
        for (const k of 'abcdefg') {
            const on = (SEG[ch[i]] || '').includes(k);
            el('polygon', { points: seg[k].map(([px, py]) => `${(dx + px + sk * (h - py)).toFixed(1)},${(y + py).toFixed(1)}`).join(' '), fill: '#161d18', opacity: on ? .92 : .055 }, g);
        }
        if (i === 2 && coma) el('rect', { x: dx + w + 4.5, y: y + h - t - .3, width: t + .6, height: t + .6, rx: 1, fill: '#161d18', opacity: .92 }, g);
    }
}

function dibujarBalanza() {
    const g = capa.balanza; vaciar(g);
    const { x0, w, cx, top } = BAL;
    sombra(g, cx, w + 6, .34);
    [x0 + 30, x0 + w - 30].forEach(px => { el('rect', { x: px - 16, y: APOYO - 7, width: 32, height: 7, rx: 2, fill: '#49545e' }, g); el('rect', { x: px - 16, y: APOYO - 7, width: 32, height: 2, fill: '#6d7984' }, g); });
    const carc = `M${x0 + 10} ${APOYO - 6} Q${x0} ${APOYO - 6} ${x0} ${APOYO - 16} L${x0 + 6} ${top + 14} Q${x0 + 8} ${top} ${x0 + 24} ${top} L${x0 + w - 24} ${top} Q${x0 + w - 8} ${top} ${x0 + w - 6} ${top + 14} L${x0 + w} ${APOYO - 16} Q${x0 + w} ${APOYO - 6} ${x0 + w - 10} ${APOYO - 6} Z`;
    el('path', { d: carc, fill: 'url(#gCarc)' }, g); el('path', { d: carc, fill: 'url(#gCarcLat)' }, g); el('path', { d: carc, fill: 'none', stroke: '#98a4ae' }, g);
    el('path', { d: `M${x0 + 22} ${top + 1.5} L${x0 + w - 22} ${top + 1.5}`, stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    el('line', { x1: x0 + 5, y1: top + 22, x2: x0 + w - 5, y2: top + 22, stroke: '#b5bfc7' }, g); el('line', { x1: x0 + 5, y1: top + 23, x2: x0 + w - 5, y2: top + 23, stroke: '#fff' }, g);
    // panel y pantalla
    el('rect', { x: x0 + 12, y: top + 32, width: w - 24, height: 62, rx: 9, fill: 'url(#gPanel)' }, g);
    el('rect', { x: x0 + 12.5, y: top + 32.5, width: w - 25, height: 61, rx: 9, fill: 'none', stroke: '#11171c', opacity: .6 }, g);
    el('rect', { x: x0 + 20, y: top + 40, width: 192, height: 46, rx: 3, fill: 'url(#gLCD)' }, g);
    el('rect', { x: x0 + 20, y: top + 40, width: 192, height: 46, rx: 3, fill: 'none', stroke: '#0d1114', 'stroke-width': 1.5, opacity: .7 }, g);
    el('path', { d: `M${x0 + 22} ${top + 42} L${x0 + 210} ${top + 42} L${x0 + 204} ${top + 52} L${x0 + 22} ${top + 52} Z`, fill: '#fff', opacity: .13 }, g);
    txt(g, x0 + 18, top + 17, i18n.t('Máx 600 g'), { 'font-size': 15, fill: '#3a4855' }); txt(g, x0 + 104, top + 17, 'd = ' + i18n.num(0.1, 1) + ' g', { 'font-size': 15, fill: '#3a4855' });
    el('circle', { cx: x0 + w - 24, cy: top + 12, r: 6.5, fill: '#dcebdf', stroke: '#7f8c97' }, g); el('circle', { cx: x0 + w - 24, cy: top + 12, r: 3.4, fill: 'none', stroke: '#7f8c97', 'stroke-width': .7 }, g); el('circle', { cx: x0 + w - 23, cy: top + 11.4, r: 2.1, fill: '#fff', stroke: '#93a79a', 'stroke-width': .5 }, g);
    // plato
    el('rect', { x: cx - 24, y: top - 11, width: 48, height: 11, fill: '#5c6872' }, g); el('rect', { x: cx - 24, y: top - 11, width: 48, height: 3, fill: '#2f3940', opacity: .5 }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'url(#gAcero)' }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'url(#gAceroV)' }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'none', stroke: '#7d8a95', 'stroke-width': .9 }, g);
    // teclas (se pueden pulsar: borde azul)
    [['ON', x0 + 220, 'on', i18n.t('Tecla ON: encender o apagar la balanza')], ['TARA', x0 + 274, 'tara', i18n.t('Tecla TARA: poner la balanza a cero')]].forEach(([t, tx, id, rotulo]) => {
        const k = el('g', { class: 'tecla', tabindex: 0, role: 'button', 'aria-label': rotulo, 'data-tecla': id }, g);
        el('rect', { class: 'foco', x: tx - 4, y: top + 39, width: 56, height: 48, rx: 9, fill: 'none', stroke: '#7fd0f2', 'stroke-width': 3 }, k);
        el('rect', { x: tx, y: top + 45, width: 48, height: 38, rx: 6, fill: '#0c1115' }, k);
        const cara = el('g', { class: 'cara' }, k);
        el('rect', { x: tx, y: top + 43, width: 48, height: 38, rx: 6, fill: 'url(#gTecla)', stroke: '#005a80', 'stroke-width': 2 }, cara);
        txt(cara, tx + 24, top + 67.5, t, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14202b' });
    });
}

// Pantalla de la balanza: lo que cambia
function renderPantalla() {
    const g = capa.pantalla; vaciar(g);
    const { x0, top } = BAL, b = E.bal;
    let ch = '    ', coma = false, menos = false;
    if (b.on) {
        if (b.prueba) { ch = '8888'; coma = true; }
        else {
            const v = b.mostrado;
            ch = Math.abs(v).toFixed(1).replace('.', '').padStart(4, ' ');
            coma = true;
            if (v < -0.04) { const i = ch.search(/\S/); if (i > 0) ch = ch.slice(0, i - 1) + '-' + ch.slice(i); else menos = true; }
        }
    }
    sieteSeg(g, x0 + 74, top + 46, ch, 20, 34, 4.2, coma);
    if (menos) el('rect', { x: x0 + 62, y: top + 61, width: 9, height: 4, rx: 1, fill: '#161d18', opacity: .92 }, g);
    if (b.on) {
        txt(g, x0 + 200, top + 80, 'g', { 'text-anchor': 'start', 'font-size': 17, 'font-weight': 700, fill: '#161d18' });
        if (b.estable && !b.prueba) el('circle', { cx: x0 + 34, cy: top + 53, r: 4.2, fill: '#161d18', opacity: .9 }, g);
        if (b.estable && !b.prueba && b.tarada && Math.abs(b.mostrado) < 0.04) txt(g, x0 + 25, top + 80, '→0←', { 'font-size': 15, 'font-weight': 700, fill: '#161d18', 'letter-spacing': -.5 });
    }
}


  // ---------- Envoltorio ----------

  LAB.balanzaDensidad = function (padre, o) {
    o = o || {};
    if (o.tema) PAL = PALETAS[o.tema];
    var g = abrir(padre, o, BAL.cx, APOYO);
    geometria(100); gradientes();
    E = { bal: { on: o.encendida !== false, prueba: false, mostrado: o.lectura || 0, estable: o.estable !== false, tarada: !!o.tarada } };
    capa.balanza = el('g', {}, g); capa.pantalla = el('g', {}, g);
    dibujarBalanza(); renderPantalla(); quitarFoco(g);
    PAL = PALETAS.claro;
    return g;
  };
  LAB.balanzaDensidad.platoY = -133;   // altura del plato respecto a la base


})();
