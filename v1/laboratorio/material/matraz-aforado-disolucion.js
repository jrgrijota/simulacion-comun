/*
 * ==============================================================
 *  Matraz aforado de 50, 100 o 250 mL ★
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Preparar una disolución» v2 (repo simulacion-practica-disolucion, PR #1 en borrador, rama claude/project-thread-4l3aic, commit 8556b69 «Material más realista», js/practica.js)
 *  Llamada: LAB.matrazAforadoDisolucion(svgOGrupo, opciones)
 *
 *  Matraz aforado de clase A con la forma real (bulbo de dos curvas, cuello con boca
 *  esmerilada y labio), anillo de aforo grabado, rótulo «100 mL ± 0,10 mL In 20 °C A»,
 *  reflejos de la ventana, fondo grueso y la disolución con menisco en el cuello y
 *  gradiente de concentración si no está mezclada. Puede llevar tapón o embudo.
 *  Medidas reales: 50 mL (280 px de alto), 100 mL (340 px), 250 mL (440 px).
 *  (x, y): centro de la base.
 *  Opciones: volumenNominal (50 | 100 | 250; 100), agua (mL dentro; 0), soluto (g
 *  disueltos; 0), mezcla (0-1: 1 homogénea, 0 todo abajo; 1), tapon (false), embudo
 *  (false), escala.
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
  var W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;
  var FR = 98, BX0 = 196, BW = 340, BCX = BX0 + BW / 2, BTOP = APOYO - 112, PX = 612, VX = 752, LX = 878;
  var VR = 50, VH = 140, VTOP = APOYO - VH;
  var ZOOM = 5, DIST_OJO = 500;            // el ojo está a 25 cm del matraz
  var RISE = 3, LAM = 6;                   // menisco: subida de 1,5 mm en la pared
  var ESC = { x: 741, y: 84, w: 164, h: 12 }, EMBX = 823, EMBY = 152, TAPX = 808, PIPX = 690;   // repisa de embudos y sitios de reposo
  var JM = APOYO - 176, YSOL = APOYO - 82;  // boca del frasco y nivel de los cristales dentro
  var GOTA = 0.05, PELICULA = 1.2;         // mL por gota; mL que quedan mojando el vaso al verter
  var MATRACES = {                         // medidas reales en px (2 px/mm)
    50: { h: 280, rb: 50, hb: 134, rin: 11, rout: 14, tol: 0.06 },
    100: { h: 340, rb: 62, hb: 166, rin: 13, rout: 16, tol: 0.10 },
    250: { h: 440, rb: 80, hb: 214, rin: 15, rout: 18, tol: 0.15 }
  };

  function coma(v, d) { return v.toFixed(d).replace('.', ',').replace('-', '−'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function alfa(c) { return clamp(.08 + c * 15, 0, .86); }
  // Geometría del matraz: forma del boceto y tabla volumen → altura (integrando r² del bulbo)
  function geometria(V) {
    var m = MATRACES[V], g = { V: V, rin: m.rin, rout: m.rout, rb: m.rb, hb: m.hb, tol: m.tol };
    g.yTop = APOYO - m.h; g.yc = APOYO - m.hb; g.yAforo = Math.round(g.yc - 0.46 * (g.yc - g.yTop));
    var rmm = m.rin / K; g.ppm = K * 1000 / (Math.PI * rmm * rmm);      // px de cuello por mL
    g.cuello = (g.yc - g.yAforo) / g.ppm;                                  // mL de cuello bajo el aforo
    // lado izquierdo del bulbo: dos cúbicas (de arriba abajo), en coordenadas relativas a PX
    var c1 = [[-m.rout, g.yc], [-m.rout, g.yc + .205 * m.hb], [-m.rb, g.yc + .30 * m.hb], [-m.rb, g.yc + .60 * m.hb]];
    var c2 = [[-m.rb, g.yc + .60 * m.hb], [-m.rb, APOYO - .13 * m.hb], [-.71 * m.rb, APOYO], [-.48 * m.rb, APOYO]];
    function bez(c, t) { var u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; }
    var pts = [], i;
    for (i = 0; i <= 40; i++) pts.push(bez(c1, i / 40));
    for (i = 1; i <= 40; i++) pts.push(bez(c2, i / 40));
    function radio(y) { for (var j = 1; j < pts.length; j++) if (pts[j][1] >= y) { var a = pts[j - 1], b = pts[j], f = (y - a[1]) / ((b[1] - a[1]) || 1); return Math.max(2, -(a[0] + (b[0] - a[0]) * f) - 3); } return 2; }
    var fondo = APOYO - 5, tabla = [[fondo, 0]], acc = 0;
    for (var y = fondo - 1; y >= g.yc; y--) { var r = radio(y + .5); acc += r * r; tabla.push([y, acc]); }
    var Vb = V - g.cuello; tabla.forEach(function (q) { q[1] = q[1] / acc * Vb; });
    g.tabla = tabla; g.Vmax = V + (g.yAforo - (g.yTop + 8)) / g.ppm;
    g.nivel = function (vol) {
      if (vol >= Vb) return g.yAforo - (vol - V) * g.ppm;
      for (var j = 1; j < tabla.length; j++) if (tabla[j][1] >= vol) { var a = tabla[j - 1], b = tabla[j]; return a[0] + (b[0] - a[0]) * (vol - a[1]) / ((b[1] - a[1]) || 1); }
      return g.yc;
    };
    g.forma = function (o) {
      var rc = m.rout - o, rb = m.rb - o, yb = APOYO - o * 1.6, L = PX, yc = g.yc, hb = m.hb;
      return 'M' + (L - rc) + ' ' + g.yTop + ' L' + (L - rc) + ' ' + yc + ' C' + (L - rc) + ' ' + (yc + .205 * hb) + ' ' + (L - rb) + ' ' + (yc + .30 * hb) + ' ' + (L - rb) + ' ' + (yc + .60 * hb) +
        ' C' + (L - rb) + ' ' + (APOYO - .13 * hb) + ' ' + (L - .71 * rb) + ' ' + yb + ' ' + (L - .48 * rb) + ' ' + yb + ' L' + (L + .48 * rb) + ' ' + yb +
        ' C' + (L + .71 * rb) + ' ' + yb + ' ' + (L + rb) + ' ' + (APOYO - .13 * hb) + ' ' + (L + rb) + ' ' + (yc + .60 * hb) +
        ' C' + (L + rb) + ' ' + (yc + .30 * hb) + ' ' + (L + rc) + ' ' + (yc + .205 * hb) + ' ' + (L + rc) + ' ' + yc + ' L' + (L + rc) + ' ' + g.yTop + ' Z';
    };
    return g;
  }
  function nivelMat() { return MZ.nivel(lab.mat.vol); }
  var REACTIVO = { formula: 'CuSO₄·5H₂O', Mtxt: '249,69 g/mol' };
  var lab = {}, MZ = geometria(100), drag = null, cu = null, st = { nivel: 'libre', enc: '1' }, movil = { matches: false };
  function bach() { return false; }
  function lectura() { return lab.lectura || 0; }
  function etiquetada() { return false; }


  // ---------- Degradados, filtros y recortes (los de la práctica) ----------
  function instalarDefs() {
  function grad(id, horizontal, stops, donde) {
    var g = el('linearGradient', horizontal ? { id: id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, donde || defs);
    stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    return g;
  }
  grad('gPared', false, [[0, '#f2f5f7'], [.7, '#e5ebef'], [1, '#d7dfe5']]);
  var gl = el('radialGradient', { id: 'gLuz', cx: .55, cy: -.2, r: .9 }, defs); el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .95 }, gl); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
  grad('gEnc', false, [[0, '#eef1f3'], [1, '#cdd5db']]);
  grad('gCanto', false, [[0, '#6a7783'], [.2, '#56636e'], [1, '#434f59']]);
  grad('gMueble', false, [[0, '#d6dde2'], [1, '#c6ced5']]);
  grad('gCarc', false, [[0, '#ffffff'], [.1, '#f3f6f8'], [.2, '#e6ebef'], [.24, '#f4f6f8'], [.7, '#e0e6ea'], [1, '#b4bec7']]);
  grad('gCarcLat', true, [[0, '#8e9aa4', .35], [.06, '#8e9aa4', 0], [.94, '#6f7c87', 0], [1, '#6f7c87', .4]]);
  grad('gPanel', false, [[0, '#3b4651'], [1, '#252d35']]);
  grad('gLCD', false, [[0, '#d6dfd1'], [1, '#bcc8b7']]);
  grad('gAcero', true, [[0, '#9eaab4'], [.18, '#e9eef1'], [.34, '#fbfcfd'], [.6, '#cfd7dd'], [.85, '#e3e8ec'], [1, '#96a2ad']]);
  grad('gAceroV', false, [[0, '#fff', .7], [.4, '#fff', 0], [1, '#4b5964', .35]]);
  grad('gTecla', false, [[0, '#fbfcfd'], [1, '#d5dce2']]);
  grad('gVidrio', true, [[0, '#48657a', .7], [.05, '#8fa9ba', .4], [.11, '#fff', .1], [.17, '#fff', .7], [.23, '#fff', .08], [.78, '#eaf2f7', .05], [.88, '#fff', .3], [.93, '#93abbb', .35], [1, '#405d72', .75]]);
  grad('gPE', true, [[0, '#b9c5ce'], [.12, '#eef2f5'], [.26, '#ffffff'], [.62, '#eaeff3'], [.88, '#d3dbe2'], [1, '#a9b6c0']]);
  grad('gTapon', true, [[0, '#1c5a94'], [.3, '#3f8fd0'], [.6, '#2a74b5'], [1, '#174d80']]);
  grad('gTopacio', true, [[0, '#2a1203'], [.06, '#5f2f0c'], [.2, '#a25a1e'], [.33, '#c47c32'], [.5, '#a05819'], [.82, '#6f3810'], [.95, '#4a2408'], [1, '#241003']]);
  grad('gTapaN', true, [[0, '#07090b'], [.16, '#2c353c'], [.3, '#56626b'], [.44, '#262e34'], [.85, '#10151a'], [1, '#050607']]);
  grad('gSomV', false, [[0, '#000', .34], [.14, '#000', 0], [.82, '#000', 0], [1, '#000', .34]]);
  grad('gCurva', true, [[0, '#1d2a35', .2], [.14, '#1d2a35', 0], [.24, '#fff', .35], [.36, '#fff', 0], [.8, '#1d2a35', 0], [1, '#1d2a35', .22]]);
  grad('gBulbo', true, [[0, '#2f4f65', .5], [.06, '#6a8ba0', .24], [.2, '#fff', 0], [.8, '#fff', 0], [.93, '#6a8ba0', .22], [1, '#2f4f65', .52]]);
  grad('gLiqH', true, [[0, '#0d3f73', .34], [.14, '#0d3f73', .05], [.5, '#fff', .07], [.86, '#0d3f73', .05], [1, '#0d3f73', .36]]);
  grad('gAgua', true, [[0, '#2f76b4', .46], [.16, '#5fa6de', .22], [.5, '#8cc4ee', .16], [.86, '#4f96d2', .24], [1, '#2a6aa5', .5]]);
  grad('gHaya', false, [[0, '#e9cfa3'], [.5, '#d9b481'], [1, '#bf9560']]);
  grad('gEsp', false, [[0, '#f7fafb'], [.45, '#c3ccd3'], [1, '#7d8a95']]);
  grad('gGoma', true, [[0, '#8f2a2a'], [.35, '#d05a50'], [1, '#7c2323']]);
  function filtro(id, attrs, hijos) { var f = el('filter', Object.assign({ id: id }, attrs), defs); hijos.forEach(function (h) { el(h[0], h[1], f); }); }
  filtro('fS', { x: '-50%', y: '-400%', width: '200%', height: '900%' }, [['feGaussianBlur', { stdDeviation: 6 }]]);
  filtro('fMuro', { x: '-30%', y: '-30%', width: '170%', height: '170%' }, [['feGaussianBlur', { stdDeviation: 11 }]]);
  filtro('fS2', { x: '-50%', y: '-400%', width: '200%', height: '900%' }, [['feGaussianBlur', { stdDeviation: 1.6 }]]);
  filtro('fHoja', { x: '-10%', y: '-10%', width: '125%', height: '125%' }, [['feDropShadow', { dx: 1, dy: 3, stdDeviation: 3, 'flood-color': '#1b2f40', 'flood-opacity': .18 }]]);
  filtro('fLupa', { x: '-20%', y: '-20%', width: '140%', height: '145%' }, [['feDropShadow', { dx: 0, dy: 4, stdDeviation: 7, 'flood-color': '#1b2f40', 'flood-opacity': .25 }]]);


  }


  // ---------- Código de dibujo copiado de la práctica ----------

  function sombra(p, cx, w, op) {
    el('ellipse', { cx: cx, cy: APOYO + 6, rx: w / 2, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx, cy: APOYO + 1.5, rx: w / 2 * .9, ry: 1.6, fill: '#18232c', opacity: op * 1.1, filter: 'url(#fS2)' }, p);
  }

  function perfil(x, ya, rin) { return ya - RISE * Math.cosh((x - PX) / LAM) / Math.cosh(rin / LAM); }

  function menisco(g, X, Y, ya, rin, e, id, relleno) {
    var n = 50, yr = ya - RISE, d = '', xa = PX - rin, xb = PX + rin;
    for (var i = 0; i <= n; i++) { var x = xa + (xb - xa) * i / n; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(perfil(x, ya, rin)).toFixed(1) + ' '; }
    var lg = el('linearGradient', { id: id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: Y(yr), x2: 0, y2: Y(ya) }, dyn);
    el('stop', { offset: 0, 'stop-color': '#eef6fb', 'stop-opacity': .55 }, lg); el('stop', { offset: .45, 'stop-color': '#c3ddef', 'stop-opacity': .45 }, lg); el('stop', { offset: 1, 'stop-color': '#79a9d1', 'stop-opacity': .5 }, lg);
    relleno(d);
    el('path', { d: d + 'L' + X(xb) + ' ' + Y(yr) + ' L' + X(xa) + ' ' + Y(yr) + ' Z', fill: 'url(#' + id + ')' }, g);
    var w = e > 1 ? 2 : 1;
    el('line', { x1: X(xa), y1: Y(yr), x2: X(xb), y2: Y(yr), stroke: '#6d95b6', 'stroke-width': .5 * w, opacity: .6 }, g);
    el('path', { d: d, fill: 'none', stroke: '#3b6c98', 'stroke-width': .8 * w, opacity: .7, 'stroke-linecap': 'round' }, g);
  }

  function coloresMatraz() {   // concentración arriba y abajo según lo mezclado
    var m = lab.mat, c = m.vol > 0 ? m.ms / m.vol : 0;
    return { arriba: alfa(c * m.mix * m.mix), abajo: alfa(c * (1 + 1.5 * (1 - m.mix))), medio: alfa(c) };
  }

  function tapon(g, cx, y, inv) {   // tapón hueco de polietileno
    var ro = MZ.rout, ri = MZ.rin, t = el('g', { transform: 'translate(' + cx + ' ' + y + ')' + (inv ? ' scale(1 -1)' : '') }, g);
    el('path', { d: 'M' + (-ri + 1) + ' 30 L' + (-ro + 2) + ' 0 L' + (ro - 2) + ' 0 L' + (ri - 1) + ' 30 Z', fill: 'url(#gPE)', opacity: .9, stroke: '#7f8d98', 'stroke-width': .9 }, t);
    el('line', { x1: -ro + 5, y1: 3, x2: -ri + 3.5, y2: 27, stroke: '#fff', 'stroke-width': 1.6, opacity: .9, 'stroke-linecap': 'round' }, t);
    el('line', { x1: -ri + 2, y1: 26, x2: ri - 2, y2: 26, stroke: '#9aa7b1', 'stroke-width': .8, opacity: .7 }, t);
    var cab = 'M' + (-ro - 6) + ' 0 L' + (-ro - 6) + ' -15 Q' + (-ro - 6) + ' -22 ' + (-ro + 1) + ' -22 L' + (ro - 1) + ' -22 Q' + (ro + 6) + ' -22 ' + (ro + 6) + ' -15 L' + (ro + 6) + ' 0 Z';
    el('path', { d: cab, fill: 'url(#gPE)', stroke: '#7f8d98', 'stroke-width': .9 }, t);
    for (var i = -2; i <= 2; i++) { el('line', { x1: i * (ro + 3) / 2.6, y1: -18, x2: i * (ro + 3) / 2.6, y2: -2.5, stroke: '#8f9ca7', 'stroke-width': 1, opacity: .5 }, t); el('line', { x1: i * (ro + 3) / 2.6 + 1, y1: -18, x2: i * (ro + 3) / 2.6 + 1, y2: -2.5, stroke: '#fff', 'stroke-width': .8, opacity: .8 }, t); }
    el('rect', { x: -ro - 5, y: -21, width: 2 * ro + 10, height: 3.4, rx: 1.7, fill: '#fff', opacity: .85 }, t);
    el('rect', { x: -ro - 6, y: -2.6, width: 2 * ro + 12, height: 2.6, fill: '#7f8d98', opacity: .28 }, t);
  }

  function embudo(g, cx, y, inv) {   // embudo de vidrio de vástago corto
    var t = el('g', { transform: 'translate(' + cx + ' ' + y + ')' + (inv ? ' scale(1 -1)' : '') }, g), e = 'M-58 -58 L-7 0 L-6 68 L6 76 L7 0 L58 -58';
    el('path', { d: e + ' Z', fill: '#eef4f8', opacity: .5 }, t);
    el('path', { d: e + ' Z', fill: 'url(#gVidrio)', opacity: .5 }, t);
    el('path', { d: 'M-53.5 -56 L-4.4 -.6 L-3.8 66 M53.5 -56 L4.4 -.6 L3.8 72', fill: 'none', stroke: '#7f9bae', 'stroke-width': .8, opacity: .7 }, t);
    el('path', { d: 'M-47 -53 L-41 -53 L-9.5 -15 L-12 -12 Z', fill: '#fff', opacity: .9 }, t);
    el('line', { x1: 40, y1: -50, x2: 13, y2: -17, stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: .6 }, t);
    el('line', { x1: -3.2, y1: 6, x2: -2.8, y2: 60, stroke: '#fff', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .95 }, t);
    el('path', { d: e, fill: 'none', stroke: '#48667c', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, t);
    el('rect', { x: -60.5, y: -61, width: 121, height: 4.6, rx: 2.3, fill: '#e6eff4', stroke: '#48667c', 'stroke-width': 1 }, t);
    el('line', { x1: -54, y1: inv ? -57.6 : -59.6, x2: 30, y2: inv ? -57.6 : -59.6, stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, t);
  }

  function matraz(g, tr, girando) {
    var m = lab.mat, gg = el('g', tr ? { transform: tr } : {}, g), RB = MZ.rb, yc = MZ.yc, yT = MZ.yTop, ro = MZ.rout, ri = MZ.rin;
    var cp = el('clipPath', { id: 'cMat' }, dyn); el('path', { d: MZ.forma(3) }, cp);
    el('path', { d: MZ.forma(0), fill: '#eef4f8', opacity: .55 }, gg);
    var gi = el('g', { 'clip-path': 'url(#cMat)' }, gg);
    if (m.vol > 0.05) {
      var col = coloresMatraz();
      if (girando) {
        el('rect', { x: PX - RB, y: yT + 30, width: 2 * RB, height: APOYO - yT - 30, fill: '#cfe6f6', opacity: .4 }, gi);
        el('rect', { x: PX - RB, y: yT + 30, width: 2 * RB, height: APOYO - yT - 30, fill: '#2f8fdc', opacity: col.medio }, gi);
      } else {
        var yn = nivelMat(), lg = el('linearGradient', { id: 'gDis', gradientUnits: 'userSpaceOnUse', x1: 0, y1: Math.min(yn, yc), x2: 0, y2: APOYO }, dyn);
        el('stop', { offset: 0, 'stop-color': '#2f8fdc', 'stop-opacity': col.arriba }, lg); el('stop', { offset: .35, 'stop-color': '#2f8fdc', 'stop-opacity': col.arriba * .7 + col.medio * .3 }, lg);
        el('stop', { offset: .62, 'stop-color': '#2580d2', 'stop-opacity': col.medio * .5 + col.abajo * .5 }, lg); el('stop', { offset: 1, 'stop-color': '#1668bd', 'stop-opacity': col.abajo }, lg);
        var cuerpoLiq = function (d) {
          var p = d + 'L' + (PX + ri) + ' ' + (yc + 2) + ' L' + (PX + RB + 4) + ' ' + (yc + 2) + ' L' + (PX + RB + 4) + ' ' + APOYO + ' L' + (PX - RB - 4) + ' ' + APOYO + ' L' + (PX - RB - 4) + ' ' + (yc + 2) + ' L' + (PX - ri) + ' ' + (yc + 2) + ' Z';
          el('path', { d: p, fill: '#cfe6f6', opacity: .4 }, gi); el('path', { d: p, fill: 'url(#gDis)' }, gi);
        };
        if (yn < yc - 1) menisco(gi, function (x) { return x; }, function (y) { return y; }, yn, ri, 1, 'gMenP', cuerpoLiq);
        else {
          el('rect', { x: PX - RB, y: yn, width: 2 * RB, height: APOYO - yn, fill: '#cfe6f6', opacity: .4 }, gi);
          el('rect', { x: PX - RB, y: yn, width: 2 * RB, height: APOYO - yn, fill: 'url(#gDis)' }, gi);
          el('ellipse', { cx: PX, cy: yn, rx: RB, ry: 2.4, fill: '#eaf5fc', opacity: .7 }, gi);
          el('line', { x1: PX - RB, y1: yn, x2: PX + RB, y2: yn, stroke: '#3b6c98', 'stroke-width': .8, opacity: .7 }, gi);
        }
        el('rect', { x: PX - RB, y: yc + 40, width: 9, height: APOYO - yc - 40, fill: '#0f4f9a', opacity: .16 * (col.medio > .1 ? 1 : 0) }, gi);
      }
    }
    // vidrio: bordes más oscuros, fondo grueso y reflejos de la ventana
    var hb = MZ.hb, yf = APOYO - 1.5, xb = .48 * RB;
    el('path', { d: MZ.forma(0), fill: 'url(#gBulbo)' }, gg);
    el('path', { d: 'M' + (PX - xb - 14) + ' ' + (yf - 6) + ' Q' + PX + ' ' + (yf - 12) + ' ' + (PX + xb + 14) + ' ' + (yf - 6) + ' L' + (PX + xb + 6) + ' ' + yf + ' L' + (PX - xb - 6) + ' ' + yf + ' Z', fill: '#c4d6e1', opacity: .8 }, gi);
    el('path', { d: 'M' + (PX - xb - 10) + ' ' + (yf - 6.4) + ' Q' + PX + ' ' + (yf - 12) + ' ' + (PX + xb + 10) + ' ' + (yf - 6.4), fill: 'none', stroke: '#5b7c92', 'stroke-width': 1, opacity: .7 }, gi);
    el('line', { x1: PX - .4 * RB, y1: yf - 1.6, x2: PX + .4 * RB, y2: yf - 1.6, stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: .95 }, gg);
    var hl = 'M' + (PX - RB + 12) + ' ' + (yc + .47 * hb) + ' Q' + (PX - RB + 8) + ' ' + (APOYO - .28 * hb) + ' ' + (PX - .62 * RB) + ' ' + (APOYO - 13);
    el('path', { d: hl, fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .26 }, gg);
    el('path', { d: hl, fill: 'none', stroke: '#fff', 'stroke-width': 2.8, 'stroke-linecap': 'round', opacity: .95 }, gg);
    var wx = PX - ro - (RB - ro) * .56, wy = yc + .33 * hb, ws = RB / 62;   // la ventana, reflejada en el hombro
    el('path', { d: 'M' + wx + ' ' + wy + ' l' + (10 * ws) + ' ' + (-9 * ws) + ' l' + (4 * ws) + ' ' + (15 * ws) + ' l' + (-10 * ws) + ' ' + (12 * ws) + ' Z', fill: '#fff', opacity: .85 }, gg);
    el('path', { d: 'M' + (wx + 5 * ws) + ' ' + (wy - 4.5 * ws) + ' l' + (4 * ws) + ' ' + (15 * ws) + ' M' + (wx + 2 * ws) + ' ' + (wy + 8.5 * ws) + ' l' + (10 * ws) + ' ' + (-10 * ws), stroke: '#b9cddb', 'stroke-width': 1, fill: 'none' }, gg);
    var hr = 'M' + (PX + RB - 9) + ' ' + (yc + .55 * hb) + ' Q' + (PX + RB - 6) + ' ' + (APOYO - .3 * hb) + ' ' + (PX + .66 * RB) + ' ' + (APOYO - 17);
    el('path', { d: hr, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .16 }, gg);
    el('path', { d: hr, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .6 }, gg);
    // cuello: paredes, boca esmerilada y labio
    el('rect', { x: PX - ro, y: yT + 2, width: 2 * ro, height: yc - yT + 4, fill: 'url(#gVidrio)', opacity: .8 }, gg);
    el('rect', { x: PX - ro + 1, y: yT + 4, width: 2 * ro - 2, height: 36, fill: '#eef3f6', opacity: .72 }, gg);
    for (var he = 0; he < 14; he++) el('line', { x1: PX - ro + 2, y1: yT + 6 + he * 2.5, x2: PX + ro - 2, y2: yT + 6 + he * 2.5, stroke: he % 2 ? '#fff' : '#a9bcc9', 'stroke-width': .6, opacity: .55 }, gg);
    el('path', { d: MZ.forma(0), fill: 'none', stroke: '#3f5f75', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: MZ.forma(3), fill: 'none', stroke: '#8fa9ba', 'stroke-width': .7, opacity: .8 }, gg);
    el('rect', { x: PX - ro - 3.5, y: yT - 3.4, width: 2 * ro + 7, height: 7.6, rx: 3.8, fill: '#e6eff4', stroke: '#3f5f75', 'stroke-width': 1.1 }, gg);
    el('line', { x1: PX - ro, y1: yT - 1.2, x2: PX + ro - 5, y2: yT - 1.2, stroke: '#fff', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, gg);
    // aforo: un anillo grabado alrededor del cuello
    el('path', { d: 'M' + (PX - ro) + ' ' + MZ.yAforo + ' Q' + PX + ' ' + (MZ.yAforo - 1.8) + ' ' + (PX + ro) + ' ' + MZ.yAforo, fill: 'none', stroke: '#14305c', 'stroke-width': .8, opacity: .4 }, gg);
    el('path', { d: 'M' + (PX - ro) + ' ' + MZ.yAforo + ' Q' + PX + ' ' + (MZ.yAforo + 1.2) + ' ' + (PX + ro) + ' ' + MZ.yAforo, fill: 'none', stroke: '#14305c', 'stroke-width': 1.5 }, gg);
    var etq = etiquetada(), ys = yc + .53 * MZ.hb;
    txt(gg, PX, ys - (etq ? 10 : 0), MZ.V + ' mL', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14305c' });
    if (!etq && MZ.V > 50) { txt(gg, PX, ys + 19, '± ' + coma(MZ.tol, 2) + ' mL', { 'text-anchor': 'middle', 'font-size': 15, fill: '#14305c' }); txt(gg, PX, ys + 38, 'In 20 °C  A', { 'text-anchor': 'middle', 'font-size': 15, fill: '#14305c' }); }
    else if (!etq) txt(gg, PX, ys + 19, '± ' + coma(MZ.tol, 2), { 'text-anchor': 'middle', 'font-size': 15, fill: '#14305c' });
    if (m.tapon) tapon(gg, PX, yT - 4);
    if (m.embudo) embudo(gg, PX, yT - 14);
    if (etq) {
      var ey = APOYO - Math.min(64, .42 * MZ.hb), w = Math.min(114, 2 * RB - 12), rot = 'rotate(-1.5 ' + PX + ' ' + (ey + 25) + ')';
      el('rect', { x: PX - w / 2, y: ey, width: w, height: 50, rx: 2, fill: '#fdfdfb', stroke: '#b8c2ca', transform: rot }, gg);
      txt(gg, PX, ey + 20, 'CuSO₄ ' + cu.c.v + (bach() ? ' mol/L' : ' g/L'), { 'text-anchor': 'middle', 'font-size': w < 100 ? 10.5 : 12, 'font-weight': 650, fill: '#1a2f6b', transform: rot });
      txt(gg, PX, ey + 39, hoy() + ' · ' + (st.nivel === 'guiada' ? st.enc : 'n.º ' + st.enc), { 'text-anchor': 'middle', 'font-size': w < 100 ? 10.5 : 12, fill: '#1a2f6b', transform: rot });
    }
  }


  // ---------- Envoltorio ----------

  LAB.matrazAforadoDisolucion = function (padre, o) {
    o = o || {};
    var V = MATRACES[o.volumenNominal] ? o.volumenNominal : 100;
    MZ = geometria(V);
    var g = abrir(padre, o, PX, APOYO); instalarDefs();
    lab = { mat: { vol: o.agua || 0, ms: o.soluto || 0, mix: o.mezcla == null ? 1 : o.mezcla, tapon: !!o.tapon, embudo: !!o.embudo, inv: 0 } };
    sombra(g, PX, 2 * MZ.rb + 26, .3);
    matraz(g);
    MZ = geometria(100);
    return g;
  };


})();
