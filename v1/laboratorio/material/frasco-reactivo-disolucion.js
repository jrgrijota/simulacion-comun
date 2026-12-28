/*
 * ==============================================================
 *  Frasco de reactivo de vidrio topacio ★
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Preparar una disolución» v2 (repo simulacion-practica-disolucion, PR #1 en borrador, rama claude/project-thread-4l3aic, commit 8556b69 «Material más realista», js/practica.js)
 *  Llamada: LAB.frascoReactivoDisolucion(svgOGrupo, opciones)
 *
 *  Frasco de reactivo sólido de vidrio topacio (132 × 150 px) con el reactivo que se
 *  adivina dentro, tapa negra de rosca estriada, etiqueta de papel con fórmula, masa
 *  molar y pictogramas GHS. Abierto: se ve la boca roscada y la tapa espera detrás.
 *  (x, y): centro de la base.
 *  Opciones: abierto (false), formula ('CuSO₄·5H₂O'), masaMolar ('249,69 g/mol'),
 *  escala. Los pictogramas son «!» (nocivo) y medio ambiente.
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

  // ===== Piezas =====
  function cristales(g, cx, cy, n, ancho, alto, sem) {
    var s = sem; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < n; i++) {
      var u = r() * 2 - 1, x = cx + u * ancho, top = alto * (1 - u * u), y = cy - r() * top, k = 2.2 + r() * 2.6, a = r() * 90, sk = (r() - .5) * k * .9;
      var c = ['#1259ad', '#1b74cf', '#2a8fe6', '#0d4690'][i % 4], tr = 'translate(' + x.toFixed(1) + ' ' + (y - k * .5).toFixed(1) + ') rotate(' + a.toFixed(0) + ')';
      el('path', { d: 'M' + (-k * .6) + ' ' + (k * .35) + ' L' + (-k * .35 + sk) + ' ' + (-k * .45) + ' L' + (k * .55 + sk) + ' ' + (-k * .4) + ' L' + (k * .6) + ' ' + (k * .3) + ' Z', fill: c, transform: tr }, g);
      if (i % 3 === 0) el('path', { d: 'M' + (-k * .3 + sk) + ' ' + (-k * .4) + ' L' + (k * .5 + sk) + ' ' + (-k * .36) + ' L' + (k * .3) + ' ' + (-k * .05) + ' Z', fill: '#8fd0ff', opacity: .75, transform: tr }, g);
    }
  }

  function ghs(g, cx, cy, r, tipo) {
    el('path', { d: 'M' + cx + ' ' + (cy - r) + ' L' + (cx + r) + ' ' + cy + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r) + ' ' + cy + ' Z', fill: '#fff', stroke: '#d0202a', 'stroke-width': 2.4 }, g);
    if (tipo === '!') { el('rect', { x: cx - 1.8, y: cy - r * .52, width: 3.6, height: r * .62, rx: 1.2, fill: '#111' }, g); el('circle', { cx: cx, cy: cy + r * .38, r: 2.1, fill: '#111' }, g); }
    else {
      el('path', { d: 'M' + (cx - r * .42) + ' ' + (cy + r * .3) + ' L' + (cx + r * .45) + ' ' + (cy + r * .3), stroke: '#111', 'stroke-width': 1.6 }, g);
      el('path', { d: 'M' + (cx - r * .2) + ' ' + (cy + r * .28) + ' L' + (cx - r * .2) + ' ' + (cy - r * .42) + ' M' + (cx - r * .2) + ' ' + (cy - r * .1) + ' l' + (-r * .22) + ' ' + (-r * .2) + ' M' + (cx - r * .2) + ' ' + (cy - r * .22) + ' l' + (r * .22) + ' ' + (-r * .2), stroke: '#111', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M' + (cx + r * .02) + ' ' + (cy + r * .12) + ' q' + (r * .2) + ' ' + (-r * .2) + ' ' + (r * .4) + ' 0 q' + (-r * .2) + ' ' + (r * .2) + ' ' + (-r * .4) + ' 0 l' + (-r * .1) + ' ' + (-r * .1) + ' l0 ' + (r * .2) + ' z', fill: '#111' }, g);
    }
  }

  function frasco(g) {
    var cx = FR, bw = 132, base = APOYO, bh = 150, ty = base - bh, x0 = cx - bw / 2;
    sombra(g, cx, bw + 10, .34);
    function tapa(x, y, n) {   // tapa negra de rosca, estriada
      el('rect', { x: x, y: y, width: 96, height: 30, rx: 4, fill: 'url(#gTapaN)', stroke: '#06080a' }, g);
      for (var i = 0; i < n; i++) { el('line', { x1: x + 5 + i * 6.2, y1: y + 5, x2: x + 5 + i * 6.2, y2: y + 28, stroke: '#000', opacity: .5 }, g); el('line', { x1: x + 6.2 + i * 6.2, y1: y + 5, x2: x + 6.2 + i * 6.2, y2: y + 28, stroke: '#8b98a2', opacity: .22 }, g); }
      el('rect', { x: x + 1, y: y + 1, width: 94, height: 3.6, rx: 2, fill: '#7a8791', opacity: .8 }, g);
      el('rect', { x: x + 14, y: y + 6, width: 9, height: 21, rx: 3, fill: '#fff', opacity: .16 }, g);
    }
    if (lab.abierto) tapa(x0 - 26, base - 30, 5);   // la tapa espera detrás del frasco
    var cuerpo = 'M' + (x0 + 8) + ' ' + base + ' Q' + x0 + ' ' + base + ' ' + x0 + ' ' + (base - 8) + ' L' + x0 + ' ' + (ty + 26) + ' Q' + x0 + ' ' + (ty + 8) + ' ' + (cx - 44) + ' ' + (ty + 4) + ' L' + (cx - 44) + ' ' + (ty - 6) + ' L' + (cx + 44) + ' ' + (ty - 6) + ' L' + (cx + 44) + ' ' + (ty + 4) + ' Q' + (cx + bw / 2) + ' ' + (ty + 8) + ' ' + (cx + bw / 2) + ' ' + (ty + 26) + ' L' + (cx + bw / 2) + ' ' + (base - 8) + ' Q' + (cx + bw / 2) + ' ' + base + ' ' + (cx + bw / 2 - 8) + ' ' + base + ' Z';
    var cp = el('clipPath', { id: 'cFrasco' }, dyn); el('path', { d: cuerpo }, cp);
    el('path', { d: cuerpo, fill: 'url(#gTopacio)' }, g);
    var gi = el('g', { 'clip-path': 'url(#cFrasco)' }, g);
    // el reactivo se adivina a través del vidrio topacio
    el('path', { d: 'M' + x0 + ' ' + (YSOL + 4) + ' Q' + (cx - 30) + ' ' + (YSOL - 5) + ' ' + cx + ' ' + (YSOL + 1) + ' T' + (x0 + bw) + ' ' + (YSOL + 3) + ' L' + (x0 + bw) + ' ' + base + ' L' + x0 + ' ' + base + ' Z', fill: '#1a1206', opacity: .42 }, gi);
    el('rect', { x: x0, y: ty - 8, width: bw, height: bh + 8, fill: 'url(#gSomV)' }, gi);
    el('rect', { x: x0, y: base - 9, width: bw, height: 9, fill: '#e2a15a', opacity: .28 }, gi);   // fondo grueso
    el('line', { x1: x0 + 10, y1: base - 9, x2: x0 + bw - 10, y2: base - 9, stroke: '#3a1c06', opacity: .5 }, gi);
    el('rect', { x: x0 + 8, y: ty + 20, width: 7, height: bh - 32, rx: 3.5, fill: '#ffd9a6', opacity: .62 }, gi);
    el('rect', { x: x0 + 18, y: ty + 26, width: 2.4, height: bh - 46, rx: 1.2, fill: '#ffe9cc', opacity: .4 }, gi);
    el('rect', { x: x0 + bw - 9, y: ty + 30, width: 3, height: bh - 48, rx: 1.5, fill: '#e9a865', opacity: .4 }, gi);
    el('path', { d: 'M' + (cx - 40) + ' ' + (ty + 9) + ' Q' + (x0 + 6) + ' ' + (ty + 11) + ' ' + (x0 + 5) + ' ' + (ty + 30), fill: 'none', stroke: '#ffd9a6', 'stroke-width': 2.2, opacity: .5, 'stroke-linecap': 'round' }, gi);
    el('path', { d: cuerpo, fill: 'none', stroke: '#2b1404', 'stroke-width': 1.2 }, g);
    if (lab.abierto) {   // boca roscada a la vista
      el('rect', { x: cx - 42, y: ty - 26, width: 84, height: 22, rx: 3, fill: 'url(#gTopacio)', stroke: '#2b1404' }, g);
      [0, 1, 2].forEach(function (i) { el('line', { x1: cx - 42, y1: ty - 21 + i * 6, x2: cx + 42, y2: ty - 19 + i * 6, stroke: '#2b1404', 'stroke-width': 1.6, opacity: .55 }, g); el('line', { x1: cx - 40, y1: ty - 22.4 + i * 6, x2: cx + 40, y2: ty - 20.4 + i * 6, stroke: '#f0b87a', 'stroke-width': .8, opacity: .55 }, g); });
      el('rect', { x: cx - 36, y: ty - 24, width: 5, height: 18, rx: 2, fill: '#ffd9a6', opacity: .5 }, g);
      el('ellipse', { cx: cx, cy: ty - 26, rx: 42, ry: 3.6, fill: '#1c0d03', stroke: '#7a4317' }, g);
      el('path', { d: 'M' + (cx - 40) + ' ' + (ty - 26.6) + ' Q' + cx + ' ' + (ty - 31) + ' ' + (cx + 40) + ' ' + (ty - 26.6), fill: 'none', stroke: '#e9a865', 'stroke-width': 1, opacity: .7 }, g);
    } else tapa(cx - 48, ty - 34, 15);
    // etiqueta de papel, curvada con el frasco
    el('rect', { x: cx - 58, y: ty + 24, width: 116, height: 112, rx: 2, fill: '#fdfdfb', stroke: '#c9d0d5' }, g);
    el('rect', { x: cx - 58, y: ty + 24, width: 116, height: 7, rx: 2, fill: '#1f5f9e' }, g);
    txt(g, cx, ty + 50, REACTIVO.formula, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14202b', 'letter-spacing': -.2 });
    txt(g, cx, ty + 68, REACTIVO.Mtxt, { 'text-anchor': 'middle', 'font-size': 15, fill: '#1e2b36', 'letter-spacing': -.2 });
    el('line', { x1: cx - 50, y1: ty + 75, x2: cx + 50, y2: ty + 75, stroke: '#14202b', 'stroke-width': .8 }, g);
    ghs(g, cx - 24, ty + 105, 20, '!'); ghs(g, cx + 24, ty + 105, 20, 'amb');
    el('rect', { x: cx - 58, y: ty + 24, width: 116, height: 112, rx: 2, fill: 'url(#gCurva)' }, g);
  }


  // ---------- Envoltorio ----------

  LAB.frascoReactivoDisolucion = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, FR, APOYO); instalarDefs();
    REACTIVO = { formula: o.formula || 'CuSO₄·5H₂O', Mtxt: o.masaMolar || '249,69 g/mol' };
    lab = { abierto: !!o.abierto };
    frasco(g);
    return g;
  };


})();
