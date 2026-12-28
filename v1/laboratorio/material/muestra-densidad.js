/*
 * ==============================================================
 *  Muestra sólida irregular pintada (Densidad)
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Densidad de un sólido» (repo simulacion-practica-densidad, js/banco.js, fusionada el 2026-12-04, dibujo del boceto fable-confirmado)
 *  Llamada: LAB.muestraDensidad(svgOGrupo, opciones)
 *
 *  Trozo alargado de sólido con pintura ciruela mate: cara iluminada arriba, cara
 *  derecha en sombra, arista con brillo. Tres formas distintas.
 *  (x, y): centro de la base.
 *  Opciones: ancho (px; 36), alto (px; 70), forma (0 | 1 | 2), giro (grados; 0),
 *  gotas (0-4: gotas de agua pegadas, recién sacado del agua), borde (false: contorno
 *  azul de «se puede coger»), escala.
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


  // ---------- Envoltorio ----------

  LAB.muestraDensidad = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, 0, 0);
    trozo(g, 0, 0, o.ancho || 36, o.alto || 70, { forma: o.forma || 0, ang: o.giro || 0, gotas: o.gotas || 0, borde: !!o.borde });
    return g;
  };


})();
