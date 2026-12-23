/*
 * ==============================================================
 *  Muelle helicoidal de acero ★ el mejor muelle
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Ley de Hooke» (repo simulacion-practica-hooke, js/practica.js, fusionada el 2026-12-04)
 *  Llamada: LAB.muelleHooke(svgOGrupo, opciones)
 *
 *  Muelle de alambre de acero visto de frente: espiras traseras en sombra, delanteras
 *  con brillo, anillas en los extremos. Puede llevar el índice rojo de la práctica y
 *  una carga colgada (portapesas con discos u objeto). Si está deformado (pasó su
 *  límite elástico) las espiras de arriba quedan abiertas.
 *  (x, y): centro de la anilla de arriba (de donde cuelga).
 *  Opciones: largo (px de hélice; 100), k (N/m: elige espiras, radio y alambre como en
 *  la práctica, de 9 a 40), espiras, radio (px), alambre (px), deformado (0 a 1),
 *  indice (px hasta la punta del índice rojo hacia la derecha; sin índice si falta),
 *  carga ('portapesas' | 'objeto'), discos (0-9 con portapesas), escala.
 *  La anilla de abajo queda en y + largo + 17.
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

  // Anilla de alambre vista de frente (terminación de un muelle, armella)
  function anilla(g, x, y, r, w) {
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#27313a', 'stroke-width': w + 1.1 }, g);
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#8c98a2', 'stroke-width': w }, g);
    el('path', { d: 'M' + (x - r * .92) + ' ' + (y - r * .38) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * .1) + ' ' + (y - r), fill: 'none', stroke: '#f6f8f9', 'stroke-width': w * .42, 'stroke-linecap': 'round' }, g);
  }

  // Muelle: hélice de alambre de acero vista de frente. Primero la mitad trasera de cada espira,
  // en sombra; después la delantera, con el brillo donde le da la luz (centro-izquierda).
  function muelle(g, x, y1, y2, N, R, o) {
    o = o || {};
    var w = o.w || 2.4, M = 40, tot = N * M, def = o.def || 0, i;
    var f = function (t) { return def ? (1 - def) * t + def * (.5 * t + .5 * Math.pow(t, .5)) : t; };
    var del = [], tras = [], brillo = [], reflejo = [], a = null, b = null, c = null, e = null;
    for (i = 0; i <= tot; i++) {
      var th = 2 * Math.PI * i / M, cs = Math.cos(th), p = [x + R * cs, y1 + (y2 - y1) * f(i / tot)], frente = Math.sin(th) >= -0.02;
      if (frente) { if (!a) del.push(a = []); a.push(p); b = null; } else { if (!b) tras.push(b = []); b.push(p); a = null; }
      if (frente && cs > -.82 && cs < .12) { if (!c) brillo.push(c = []); c.push(p); } else c = null;
      if (frente && cs > .5 && cs < .86) { if (!e) reflejo.push(e = []); e.push(p); } else e = null;
    }
    // el hilo que sale hacia las anillas
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2c363e', 'stroke-width': w + .6, 'stroke-linecap': 'round' }, g); });
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#66727c', 'stroke-width': Math.max(.8, w - .5), 'stroke-linecap': 'round' }, g); });
    el('path', { d: 'M' + (x + R) + ' ' + y1 + ' Q' + (x + R) + ' ' + (y1 - 5) + ' ' + (x + 2) + ' ' + (y1 - 5), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (x + R) + ' ' + y2 + ' Q' + (x + R) + ' ' + (y2 + 4) + ' ' + (x + 2) + ' ' + (y2 + 3), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    anilla(g, x, y1 - 9.5, 5, w * .9);
    anilla(g, x, y2 + 7.5, 5, w * .9);
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2a343c', 'stroke-width': w + .9, 'stroke-linecap': 'round' }, g); });
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#8e9aa4', 'stroke-width': w, 'stroke-linecap': 'round' }, g); });
    reflejo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#c5ced5', 'stroke-width': w * .4, 'stroke-linecap': 'round' }, g); });
    brillo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#fbfcfd', 'stroke-width': w * .46, 'stroke-linecap': 'round', transform: 'translate(0 -.35)' }, g); });
  }

  // Aspecto de cada muelle: más duro, alambre más grueso y espiras más anchas.
  function aspecto(d) { var t = clamp((d.k - 9) / 31, 0, 1); return { N: Math.round(19 - 6 * t), R: 6.5 + 3.5 * t, w: 1.7 + 1.5 * t }; }

  var RANURA = [3, null, null, -11, null, 8, null, null, -4];

  function disco(g, x, y, i) {
    el('rect', { x: x - 28, y: y, width: 56, height: 4.4, rx: 1, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .6 }, g);
    el('line', { x1: x - 26.5, y1: y + .75, x2: x + 26.5, y2: y + .75, stroke: '#fff8d8', 'stroke-width': .7, opacity: .7 }, g);
    el('line', { x1: x - 27, y1: y + 3.8, x2: x + 27, y2: y + 3.8, stroke: '#3f2e08', 'stroke-width': .7, opacity: .45 }, g);
    var r = RANURA[(i || 0) % RANURA.length];
    if (r == null) return;
    el('rect', { x: x + r - 2.2, y: y + .5, width: 4.4, height: 3.4, fill: '#2b1f06', opacity: .72 }, g);
    el('line', { x1: x + r + 2.2, y1: y + .6, x2: x + r + 2.2, y2: y + 3.8, stroke: '#ffeeb0', 'stroke-width': .5, opacity: .8 }, g);
  }

  function gancho(g, d) {
    el('path', { d: d, fill: 'none', stroke: '#4f3b0c', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: '#cfae58', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: '#fff3c4', 'stroke-width': .8, 'stroke-linecap': 'round', transform: 'translate(-.6 -.3)' }, g);
  }

  // Portapesas de latón (10 g) con n discos de 10 g. (x,y) = punto del que cuelga.
  function portapesas(g, x, y, n) {
    gancho(g, 'M' + x + ' ' + (y + 15) + ' Q' + (x + 6.5) + ' ' + (y + 14) + ' ' + (x + 6.5) + ' ' + (y + 8) + ' Q' + (x + 6.5) + ' ' + (y + 1.5) + ' ' + x + ' ' + (y + 1) + ' Q' + (x - 3) + ' ' + (y + 1) + ' ' + (x - 4.5) + ' ' + (y + 3.5));
    el('rect', { x: x - 2.6, y: y + 14, width: 5.2, height: 104, rx: 1, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .6 }, g);
    el('rect', { x: x - 3.6, y: y + 14, width: 7.2, height: 3, rx: 1, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .5 }, g);
    // platillo: disco grueso con bisel
    el('rect', { x: x - 5.5, y: y + 114.5, width: 11, height: 4, rx: 1, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .5 }, g);
    el('rect', { x: x - 29, y: y + 118, width: 58, height: 7, rx: 1.8, fill: 'url(#gLaton)', stroke: '#4f3b0c', 'stroke-width': .8 }, g);
    el('line', { x1: x - 27, y1: y + 119.1, x2: x + 27, y2: y + 119.1, stroke: '#fff8d8', 'stroke-width': 1, opacity: .75 }, g);
    el('line', { x1: x - 28, y1: y + 123.6, x2: x + 28, y2: y + 123.6, stroke: '#3f2e08', 'stroke-width': 1.2, opacity: .4 }, g);
    for (var i = 0; i < n; i++) disco(g, x, y + 118 - 4.4 * (i + 1), i);
    if (n) el('rect', { x: x - 28, y: y + 118 - 4.4 * n - 2.5, width: 56, height: 2.5, fill: '#1d1503', opacity: 0 }, g);
  }

  // Objeto misterioso: cilindro de acero torneado de 20 mm × 30 mm con armella y etiqueta «?».
  function objeto(g, x, y) {
    anilla(g, x, y + 8, 5, 2.2);
    el('rect', { x: x - 2.2, y: y + 12.5, width: 4.4, height: 4, fill: 'url(#gObj)', stroke: '#3f4950', 'stroke-width': .5 }, g);
    el('rect', { x: x - 20, y: y + 16, width: 40, height: 60, rx: 2.6, fill: 'url(#gObj)', stroke: '#363f46', 'stroke-width': .9 }, g);
    // chaflanes y ranura torneada
    el('rect', { x: x - 19.4, y: y + 16.5, width: 38.8, height: 3.2, rx: 1.6, fill: '#fff', opacity: .5 }, g);
    el('line', { x1: x - 19.6, y1: y + 20, x2: x + 19.6, y2: y + 20, stroke: '#2b343b', 'stroke-width': .6, opacity: .55 }, g);
    el('rect', { x: x - 19.4, y: y + 72.2, width: 38.8, height: 3.4, rx: 1.6, fill: '#11181d', opacity: .32 }, g);
    el('line', { x1: x - 19.6, y1: y + 72, x2: x + 19.6, y2: y + 72, stroke: '#fff', 'stroke-width': .5, opacity: .5 }, g);
    el('line', { x1: x - 19.8, y1: y + 28, x2: x + 19.8, y2: y + 28, stroke: '#20282e', 'stroke-width': .9, opacity: .6 }, g);
    el('line', { x1: x - 19.8, y1: y + 29, x2: x + 19.8, y2: y + 29, stroke: '#fff', 'stroke-width': .6, opacity: .6 }, g);
    for (var i = 0; i < 9; i++) el('line', { x1: x - 19.5, y1: y + 33 + i * 4.3, x2: x + 19.5, y2: y + 33 + i * 4.3, stroke: i % 2 ? '#fff' : '#1b2228', 'stroke-width': .4, opacity: .1 }, g);
    el('rect', { x: x - 9.6, y: y + 21, width: 1.6, height: 50, fill: '#fff', opacity: .55 }, g);
    // etiqueta de cartulina atada con hilo (a la izquierda, para no tapar la regla)
    el('path', { d: 'M' + (x - 4) + ' ' + (y + 10) + ' Q' + (x - 15) + ' ' + (y + 18) + ' ' + (x - 23) + ' ' + (y + 35), fill: 'none', stroke: '#7d7867', 'stroke-width': .9 }, g);
    var tg = el('g', { transform: 'rotate(9 ' + (x - 30) + ' ' + (y + 44) + ')' }, g);
    el('path', { d: 'M' + (x - 20) + ' ' + (y + 35) + ' h-19 v21 h19 l4.5 -10.5 z', fill: '#f6efd9', stroke: '#b9ae88', 'stroke-width': .8, filter: 'url(#fHoja)' }, tg);
    el('path', { d: 'M' + (x - 38.4) + ' ' + (y + 35.6) + ' h17.8', stroke: '#fff', 'stroke-width': .8, opacity: .8 }, tg);
    el('circle', { cx: x - 20, cy: y + 45.5, r: 2.4, fill: '#e3d9b8', stroke: '#a59a74', 'stroke-width': .6 }, tg);
    el('circle', { cx: x - 20, cy: y + 45.5, r: 1, fill: '#5d5848' }, tg);
    txt(tg, x - 30.5, y + 51, '?', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#14202b' });
  }


  // ---------- Envoltorio ----------

  LAB.muelleHooke = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, 0, 0); instalarDefs();
    var a = o.k != null ? aspecto({ k: o.k }) : { N: 16, R: 8, w: 2.2 };
    if (o.espiras) a.N = o.espiras; if (o.radio) a.R = o.radio; if (o.alambre) a.w = o.alambre;
    var y1 = 9.5, y2 = y1 + (o.largo || 100), yi = y2 + 8, SX = 0;
    muelle(g, 0, y1, y2, a.N, a.R, { w: a.w, def: o.deformado || 0 });
    if (o.indice) {
      var RUL = o.indice;
      el('path', { d: 'M' + (SX - 10) + ' ' + (yi - 1.9) + ' L' + (RUL - 6) + ' ' + (yi - 1.9) + ' L' + (RUL + 4) + ' ' + yi + ' L' + (RUL - 6) + ' ' + (yi + 1.9) + ' L' + (SX - 10) + ' ' + (yi + 1.9) + ' Z', fill: 'url(#gIndice)', stroke: '#6d120c', 'stroke-width': .5 }, g);
      el('rect', { x: SX - 5, y: yi - 3.4, width: 10, height: 6.8, rx: 1.4, fill: 'url(#gAlu)', stroke: '#434e57', 'stroke-width': .7 }, g);
      el('circle', { cx: SX, cy: yi, r: 1.3, fill: '#20282e' }, g);
    }
    if (o.carga === 'portapesas') portapesas(g, 0, yi + 3, o.discos || 0);
    else if (o.carga === 'objeto') objeto(g, 0, yi + 3);
    return g;
  };


})();
