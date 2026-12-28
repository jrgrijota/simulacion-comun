/*
 * ==============================================================
 *  Regla vertical de acero esmaltado (mm)
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Ley de Hooke» (repo simulacion-practica-hooke, js/practica.js, fusionada el 2026-12-04)
 *  Llamada: LAB.reglaHooke(svgOGrupo, opciones)
 *
 *  Regla milimetrada de 0 a 210 mm (60 × 466 px) con bisel, remaches, números cada
 *  10 mm y «mm». Puede llevar la pegatina amarilla que marca l₀.
 *  (x, y): borde izquierdo de la regla a la altura de la marca 0.
 *  Opciones: l0 (mm donde va la pegatina «l₀»; sin pegatina si falta), escala.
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
  var SX = 440, RUL = 478, RULW = 60, R0 = 80, RX = 584;
  var EX = RX + 56;                       // carril del ojo
  var CAJA = 168, PILA = CAJA - 56, PORTA_CAJA = CAJA + 52, YT = APOYO - 20;
  var OBJ_X = 352;                        // objeto misterioso sobre la mesa
  var LUPA = { x: 206, y: 232, r: 126 }, ZOOM = 5;
  var SUELO = APOYO - 20;                 // la base del soporte queda bajo la carga
  var G = 9.80, DISCOS = 9, M_EFECTIVA = 0.003;
  var DIST_LECTURA = 150, SEP_INDICE = 3; // mm: paralaje = (l − ojo) · 3 / 150
  var Y = function (l) { return R0 + l * K; };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function coma(v, d) { var x = v.toFixed(d).replace('-', '−'); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  function trazo(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  var capa = {}, st = { nivel: 'guiada', muelle: '', ojo: 0 }, MUELLES = { guiada: {}, libre: {} }, DATOS = { l0: null };
  function datos() { return DATOS; }
  function nombreMuelle(id) { return 'Muelle ' + id; }
  var regletaIds = [];


  // ---------- Degradados, filtros y recortes (los de la práctica) ----------
  function instalarDefs() {
  function grad(id, horizontal, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>';
  }
  var CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
  var LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
  var ACERO = [[0, '#454f57'], [.08, '#8a96a0'], [.2, '#dfe5e9'], [.29, '#ffffff'], [.4, '#b3bdc4'], [.54, '#77838d'], [.66, '#5f6b75'], [.8, '#b0bac1'], [.92, '#d9dfe3'], [1, '#48525a']];
  defs.innerHTML =
    grad('gPared', false, [[0, '#f4f6f8'], [.6, '#e8edf0'], [1, '#dbe2e7']]) +
    '<radialGradient id="gLuz" cx=".3" cy="-.25" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gVin" cx=".45" cy=".4" r=".8"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".13"/></radialGradient>' +
    grad('gAzulejo', false, [[0, '#fbfcfd'], [.5, '#f1f4f6'], [1, '#e3e8ec']]) +
    grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
    grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
    grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
    grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
    grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
    grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
    grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
    grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
    grad('gLaton', true, LATON) + grad('gLatonV', false, LATON) +
    grad('gObj', true, ACERO) +
    grad('gHilo', true, [[0, '#39434b'], [.3, '#c9d1d7'], [.45, '#ffffff'], [.7, '#8a96a0'], [1, '#353f47']]) +
    grad('gRegla', true, [[0, '#ffffff'], [.05, '#fcfcf8'], [.8, '#f5f5ee'], [.94, '#eaebe2'], [1, '#cfd1c6']]) +
    grad('gReglaZ', true, [[0, '#ffffff'], [.04, '#fbfbf6'], [1, '#f1f1e8']]) +
    grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
    grad('gIndice', false, [[0, '#e8665d'], [.35, '#c42a20'], [1, '#86170f']]) +
    '<linearGradient id="gBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
    '<radialGradient id="gCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
    '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
    '<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + APOYO + '"><feDropShadow dx="9" dy="11" stdDeviation="6" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fMuroM" filterUnits="userSpaceOnUse" x="' + (SX - 80) + '" y="36" width="150" height="' + (APOYO - 36) + '"><feDropShadow dx="8" dy="10" stdDeviation="5" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<filter id="fMano" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#1b2f40" flood-opacity=".28"/></filter>' +
    '<clipPath id="cL"><circle cx="' + LUPA.x + '" cy="' + LUPA.y + '" r="' + LUPA.r + '"/></clipPath>';

  }


  // ---------- Código de dibujo copiado de la práctica ----------

  // Placa grabada atornillada al mueble
  function placa(p, cx, s) {
    var w = s.length * 8.6 + 28, y = CANTO + 34;
    el('rect', { x: cx - w / 2 + 1, y: y + 2, width: w, height: 28, rx: 3, fill: '#1d2a35', opacity: .22, filter: 'url(#fS2)' }, p);
    el('rect', { x: cx - w / 2, y: y, width: w, height: 28, rx: 3, fill: '#f6f8f9', stroke: '#8f9ca7' }, p);
    el('rect', { x: cx - w / 2 + 1, y: y + 1, width: w - 2, height: 6, rx: 2, fill: '#fff' }, p);
    el('rect', { x: cx - w / 2 + 1, y: y + 22, width: w - 2, height: 5, rx: 2, fill: '#dfe5e9' }, p);
    [cx - w / 2 + 8, cx + w / 2 - 8].forEach(function (x) {
      el('circle', { cx: x, cy: y + 14, r: 2.6, fill: 'url(#gAlu)', stroke: '#6f7c87', 'stroke-width': .6 }, p);
      el('line', { x1: x - 1.6, y1: y + 14.9, x2: x + 1.6, y2: y + 13.1, stroke: '#4d5963', 'stroke-width': .8 }, p);
    });
    txt(p, cx, y + 19.5, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1e2b36' });
  }

  function dibujarRegla() {
    var g = capa.regla; vaciar(g);
    var yt = R0 - 22, yb = Y(210) + 16;
    // regla de acero esmaltado: cara, bisel izquierdo y canto derecho en sombra
    el('rect', { x: RUL, y: yt, width: RULW + 2.5, height: yb - yt, rx: 2.5, fill: '#9ea596', stroke: '#6f766a', 'stroke-width': .8 }, g);
    el('rect', { x: RUL, y: yt, width: RULW, height: yb - yt, rx: 2, fill: 'url(#gRegla)', stroke: '#8a9186', 'stroke-width': .8 }, g);
    el('line', { x1: RUL + 1.2, y1: yt + 2, x2: RUL + 1.2, y2: yb - 2, stroke: '#fff', 'stroke-width': 1.4 }, g);
    el('line', { x1: RUL + 2, y1: yt + 1.2, x2: RUL + RULW - 2, y2: yt + 1.2, stroke: '#fff', 'stroke-width': 1.2 }, g);
    for (var v = 0; v <= 210; v++) {
      var y = Y(v), len = v % 10 === 0 ? 20 : v % 5 === 0 ? 14 : 8;
      el('line', { x1: RUL, y1: y, x2: RUL + len, y2: y, stroke: '#14202b', 'stroke-width': v % 10 === 0 ? 1.5 : .9 }, g);
      if (v % 10 === 0) txt(g, RUL + RULW - 6, y + 5.2, String(v), { 'font-size': 15, 'font-weight': 600, fill: '#14202b', 'text-anchor': 'end', 'letter-spacing': -.4 });
    }
    txt(g, RUL + RULW - 6, yt + 15, 'mm', { 'font-size': 15, fill: '#3a4855', 'text-anchor': 'end' });
    // remaches
    [[RUL + 13, yt + 9], [RUL + 13, yb - 7], [RUL + RULW - 13, yb - 7]].forEach(function (q) {
      el('circle', { cx: q[0], cy: q[1], r: 3, fill: 'url(#gAlu)', stroke: '#5f6c77', 'stroke-width': .7 }, g);
      el('path', { d: 'M' + (q[0] - 1.8) + ' ' + (q[1] - .8) + ' A2 2 0 0 1 ' + (q[0] + .6) + ' ' + (q[1] - 1.9), fill: 'none', stroke: '#fff', 'stroke-width': .8, 'stroke-linecap': 'round' }, g);
    });
    // pegatina que marca l0 (la pone el técnico con el muelle recién colgado)
    if (datos().l0 == null) return;
    var yl = Y(datos().l0), px = RUL + RULW;
    el('path', { d: 'M' + (px - 9) + ' ' + (yl + 1.5) + ' L' + (px + 3) + ' ' + (yl - 8.5) + ' L' + (px + 32) + ' ' + (yl - 8) + ' L' + (px + 32) + ' ' + (yl + 12) + ' L' + (px + 3) + ' ' + (yl + 11.5) + ' Z', fill: '#1d2a35', opacity: .22, filter: 'url(#fS2)' }, g);
    el('path', { d: 'M' + (px - 10) + ' ' + yl + ' L' + (px + 2) + ' ' + (yl - 10) + ' L' + (px + 30) + ' ' + (yl - 10) + ' L' + (px + 30) + ' ' + (yl + 10) + ' L' + (px + 2) + ' ' + (yl + 10) + ' Z', fill: '#ffd65c', stroke: '#b88a00', 'stroke-width': .8 }, g);
    el('path', { d: 'M' + (px + 2.5) + ' ' + (yl - 9.2) + ' H' + (px + 29.4), stroke: '#fff3bf', 'stroke-width': 1.2 }, g);
    el('path', { d: 'M' + (px + 24) + ' ' + (yl + 10) + ' L' + (px + 30) + ' ' + (yl + 4) + ' L' + (px + 30) + ' ' + (yl + 10) + ' Z', fill: '#e2b52f' }, g);
    txt(g, px + 16, yl + 5, 'l₀', { 'font-size': 15, 'font-weight': 700, fill: '#14202b', 'text-anchor': 'middle' });
    var pl = capa.placas; vaciar(pl);
    placa(pl, CAJA, _t('Caja de pesas · 10 g'));
    placa(pl, 604, _t('Regla · división 1 mm'));
    placa(pl, 398, nombreMuelle(st.muelle));
  }


  // ---------- Envoltorio ----------

  LAB.reglaHooke = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, RUL, R0); instalarDefs();
    DATOS = { l0: o.l0 == null ? null : o.l0 };
    capa.regla = el('g', { filter: 'url(#fMuro)' }, g); capa.placas = fuera();
    dibujarRegla();
    return g;
  };


})();
