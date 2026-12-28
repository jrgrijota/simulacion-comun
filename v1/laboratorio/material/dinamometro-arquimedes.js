/*
 * ==============================================================
 *  Dinamómetro de tubo de metacrilato ★ el mejor dinamómetro
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Principio de Arquímedes» (repo simulacion-practica-arquimedes, PR #1 en borrador, rama claude/project-thread-6fjk6o, js/practica.js)
 *  Llamada: LAB.dinamometroArquimedes(svgOGrupo, opciones)
 *
 *  Dinamómetro de tubo transparente (Ø 36 mm) con el muelle a la vista, índice rojo,
 *  banda de escala impresa de 0 a 1,2 N (división 0,05 N), tapones de aluminio,
 *  gancho y etiqueta «Muelle 4 · k = 25,0 N/m» atada. Cuelga de un brazo cromado con
 *  nuez que llega hasta la varilla del soporte, 270 px a la derecha.
 *  (x, y): eje del tubo a la altura del brazo (y = cara de arriba del brazo).
 *  Opciones: fuerza (N, de 0 a 1,3: mueve el índice), cilindro ({mat, h, etiqueta}
 *  para colgar un cilindro de cilindro-arquimedes), escala, textos ({'Muelle 4': '…'}).
 *  1 N = 80 px. El gancho queda en y + 86 + fuerza·80 + 116.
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
  var PXN = 80;                           // dinamómetro: k = 25,0 N/m → 1 N = 40 mm = 80 px
  var SX = 330, TUBO = 72, TW = TUBO / 2, RUL = SX + 8, RX = 600, EX = SX + 36 + 40;
  var CX = SX - 10;                       // eje del muelle, de la varilla y del cilindro colgado
  var BASEH = 20, VX = SX - 10, RI = 60, RO = 64, RIM = APOYO - BASEH - 166, LV = RIM + 10, FONDO = APOYO - BASEH - 8;
  var CW = 72;                            // cilindros de Ø 36 mm
  var BX0 = 40, BW = 220, BCX = 150, BT = APOYO - 50, PT = BT - 21, VCX = 180;
  var BASE_Y = APOYO - 20;                // cara de arriba de la base del soporte
  var LISTO_X = 452;                      // sitio del cilindro elegido, sobre la base del soporte
  var BEA_X = 535;                        // vaso de precipitados con el líquido, sobre la base
  var TACO = [716, 806, 896];             // cilindros de práctica en su taco de haya
  var PRB = { x: 690, y0: APOYO - 24, rIn: 21, cap: 50 };   // probeta de 50 mL (solo en Libre)
  PRB.ml = 1000 / (Math.PI * 10.5 * 10.5) * K;            // px por mL
  PRB.yTope = PRB.y0 - PRB.cap * PRB.ml; PRB.yBoca = PRB.yTope - 40;
  var A_MIN = -90, A_MAX = 170;           // recorrido de la nuez por la varilla
  var G = 9.80;
  var AC = Math.PI * 1.8 * 1.8;           // cm²: base de los cilindros (Ø 36 mm)
  var AV = Math.PI * 3 * 3;               // cm²: interior del vaso de rebose (Ø 60 mm)
  var LS = (FONDO - LV) / K;              // mm: altura del pico sobre el fondo interior
  var BORDE = (FONDO - RIM) / K;          // mm: altura del borde
  var VASITO_VIDRIO = 28.6, VASITO_CAP = 52, AVAS = Math.PI * 2 * 2;   // g, mL, cm²
  var DIST_LECTURA = 150, SEP_INDICE = 3; // mm: el índice está 3 mm por dentro de la banda impresa
  var GOTA = 0.05;                        // mL por gota
  var ESTRECHO = false;
  var LUPA = { x: 818, y: 236, r: 108 }, ZOOM = 5;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function trazo(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  function coma(v, d) { var x = v.toFixed(d).replace('-', '−'); if (x === '−' + (0).toFixed(d)) x = (0).toFixed(d); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  var MAT_DIB = {
    al: { f: 'url(#gAlC)', borde: '#4b555e', raya: '#2b343b', luz: .55, letra: '#3b464f', aro: '#56616b' },
    pvc: { f: 'url(#gPVC)', borde: '#101418', raya: '#0b0e10', luz: .25, letra: '#c4cbd1', aro: '#8f99a2' },
    haya: { f: 'url(#gHaya)', borde: '#5e3c1c', raya: '#4a2e14', luz: .45, letra: '#4a2e14', aro: '#6b4521' },
    pom: { f: 'url(#gPOM)', borde: '#8c897d', raya: '#6c695e', luz: .6, letra: '#4f4c42', aro: '#7d7a6e' },
    ptfe: { f: 'url(#gPTFE)', borde: '#8f969a', raya: '#7a8287', luz: .6, letra: '#4c5459', aro: '#80888d' },
    laton: { f: 'url(#gLaton)', borde: '#5a4311', raya: '#4f3b0c', luz: .6, letra: '#4f3b0c', aro: '#6a5016' },
    acero: { f: 'url(#gAceroC)', borde: '#363f46', raya: '#20282e', luz: .55, letra: '#2b343b', aro: '#4b555e' }
  };
  var TECLAS = { on: { x: BX0 + 140, w: 28 }, tara: { x: BX0 + 172, w: 38 } };
  var PICO_BEA = { x: -48, y: -142 };
  var TINTES = {
    agua: [['#1f67a8', .55], ['#5aa9e0', .34], ['#8ccbf2', .24], ['#4f9fd8', .34], ['#1c5f9c', .58], '#4f86b4'],
    alcohol: [['#4f7896', .42], ['#9cc3dc', .22], ['#cfe4f1', .16], ['#94bfdb', .22], ['#4a7392', .44], '#7898b0'],
    aceite: [['#9c720e', .62], ['#dcb33a', .46], ['#f3d873', .36], ['#d9a92a', .46], ['#946b0d', .64], '#a98420'],
    salada: [['#256c9c', .55], ['#66b0dc', .34], ['#9dd2f0', .25], ['#5aa6d6', .34], ['#20628f', .58], '#4d88ad'],
    glicerina: [['#5d7486', .5], ['#b6cad6', .3], ['#dfe9ef', .26], ['#aec3d0', .3], ['#566d7f', .52], '#71889a'],
    problema: [['#2f7d5a', .52], ['#6cc29a', .32], ['#a7dcc0', .24], ['#62b78e', .32], ['#2a7352', .55], '#4e9473']
  };
  var LIQUIDOS = {
    agua: { nombre: 'Agua destilada', corto: 'agua', rho: 1.00 },
    alcohol: { nombre: 'Alcohol de 96°', corto: 'alcohol', rho: 0.81 },
    aceite: { nombre: 'Aceite de girasol', corto: 'aceite', rho: 0.92 },
    salada: { nombre: 'Agua salada saturada', corto: 'agua salada', rho: 1.20 },
    glicerina: { nombre: 'Glicerina', corto: 'glicerina', rho: 1.26 },
    problema: { nombre: 'Líquido problema', corto: 'líquido problema', rho: 1.10 }
  };
  var capa = {}, st = { liq: 'agua', nivel: 'libre', ojo: 0 }, lab = {}, dinFoco = false, beaFoco = false;
  function liq() { return LIQUIDOS[st.liq]; }
  function pistaActiva() { return null; }
  function nivel() { return lab.nivelmm; }
  function yNivel() { return FONDO - nivel() * K; }
  function yIndice() { return lab.A + 86 + clamp(lab.F || 0, -0.15, 1.3) * PXN; }
  function pantalla() { return lab.lectura || 0; }
  function enPlato() { return true; }
  function goteando() { return false; }
  function cil() { return {}; }
  function etiquetaCil(k) { return k; }
  function liquidoDe(o) { st.liq = o.liquido && TINTES[o.liquido] ? o.liquido : 'agua'; pintarTinte(); }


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
    grad('gReglaZ', true, [[0, '#ffffff'], [.04, '#fbfbf6'], [1, '#f1f1e8']]) +
    grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
    grad('gHaya', true, [[0, '#9b6a3c'], [.12, '#c99a64'], [.3, '#ecc995'], [.42, '#e2bb85'], [.7, '#c79660'], [.9, '#b0814e'], [1, '#86592f']]) +
    grad('gIndice', false, [[0, '#e8665d'], [.35, '#c42a20'], [1, '#86170f']]) +
    grad('gAlC', true, [[0, '#6f7a84'], [.08, '#a7b1b9'], [.22, '#e9edf0'], [.31, '#fbfcfd'], [.42, '#d5dbe0'], [.62, '#a3adb5'], [.82, '#c4ccd2'], [.93, '#9ba5ae'], [1, '#68737d']]) +
    grad('gPVC', true, [[0, '#1d2226'], [.12, '#3a4248'], [.27, '#68717a'], [.36, '#59626a'], [.6, '#3a4148'], [.88, '#2e343a'], [1, '#191d21']]) +
    grad('gPOM', true, [[0, '#a9a69a'], [.1, '#d9d6cb'], [.27, '#f8f7f1'], [.36, '#fffffb'], [.5, '#ecebe3'], [.8, '#d3d0c4'], [1, '#9e9b8f']]) +
    grad('gPTFE', true, [[0, '#b3b8bb'], [.1, '#dfe3e4'], [.28, '#fbfcfc'], [.4, '#f1f3f3'], [.7, '#e2e6e7'], [.9, '#cfd4d6'], [1, '#a7adb1']]) +
    grad('gLaton', true, LATON) + grad('gAceroC', true, ACERO) +
    grad('gVidrio', true, [[0, '#48657a', .7], [.04, '#8fa9ba', .4], [.09, '#ffffff', .1], [.14, '#ffffff', .75], [.2, '#ffffff', .08], [.8, '#eaf2f7', .05], [.89, '#ffffff', .32], [.95, '#93abbb', .35], [1, '#405d72', .75]]) +
    '<linearGradient id="gLiq" x1="0" y1="0" x2="1" y2="0"></linearGradient>' +
    grad('gCarc', false, [[0, '#ffffff'], [.15, '#f1f4f6'], [.7, '#e2e7eb'], [1, '#c2cbd2']]) +
    grad('gPanel', false, [[0, '#3b4651'], [1, '#252d35']]) +
    grad('gLCD', false, [[0, '#d6dfd1'], [1, '#bcc8b7']]) +
    grad('gAcero', true, [[0, '#9eaab4'], [.18, '#e9eef1'], [.34, '#fbfcfd'], [.6, '#cfd7dd'], [.85, '#e3e8ec'], [1, '#96a2ad']]) +
    grad('gTecla', false, [[0, '#fbfcfd'], [1, '#d5dce2']]) +
    '<linearGradient id="gBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
    '<radialGradient id="gCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
    '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
    '<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + APOYO + '"><feDropShadow dx="9" dy="11" stdDeviation="6" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<filter id="fMano" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<clipPath id="cInt"><rect x="' + (VX - RI) + '" y="' + (RIM - 40) + '" width="' + (2 * RI) + '" height="' + (FONDO - RIM + 40) + '"/></clipPath>' +
    '<clipPath id="cSobre"><rect id="cSobreR" x="0" y="-200" width="' + W + '" height="' + (LV + 200) + '"/></clipPath>' +
    '<clipPath id="cBajo"><rect id="cBajoR" x="' + (VX - RI) + '" y="' + LV + '" width="' + (2 * RI) + '" height="' + (FONDO - LV) + '"/></clipPath>' +
    '<clipPath id="cBea"><path id="cBeaP" d=""/></clipPath>' +
    '<clipPath id="cVas"><rect x="' + (-41.5) + '" y="-90" width="83" height="86"/></clipPath>' +
    '<clipPath id="cPrb"><rect x="' + (PRB.x - PRB.rIn) + '" y="' + (PRB.yBoca) + '" width="' + (2 * PRB.rIn) + '" height="' + (PRB.y0 - PRB.yBoca) + '"/></clipPath>' +
    '<clipPath id="cL"><circle id="cLc" cx="' + LUPA.x + '" cy="' + LUPA.y + '" r="' + LUPA.r + '"/></clipPath>';


  }


  // ---------- Código de dibujo copiado de la práctica ----------

  function pintarTinte() {
    var t = TINTES[st.liq], g = defs.querySelector('#gLiq');
    g.innerHTML = [0, .1, .5, .9, 1].map(function (o, i) { return '<stop offset="' + o + '" stop-color="' + t[i][0] + '" stop-opacity="' + t[i][1] + '"/>'; }).join('');
  }

  function colorSuperficie() { return TINTES[st.liq][5]; }

  // ===== Utilidades de dibujo =====
  function sombra(p, cx, w, op, y) {
    op = op == null ? .3 : op; y = y == null ? APOYO : y;
    el('ellipse', { cx: cx + 5, cy: y + 6, rx: w / 2 + 6, ry: 6, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx + 1, cy: y + 1.2, rx: w / 2 * .96, ry: 1.9, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
  }

  function anilla(g, x, y, r, w) {
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#27313a', 'stroke-width': w + 1.1 }, g);
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#8c98a2', 'stroke-width': w }, g);
    el('path', { d: 'M' + (x - r * .92) + ' ' + (y - r * .38) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * .1) + ' ' + (y - r), fill: 'none', stroke: '#f6f8f9', 'stroke-width': w * .42, 'stroke-linecap': 'round' }, g);
  }

  // Muelle de acero visto de frente: primero la mitad trasera de cada espira, en sombra; luego la delantera con su brillo
  function muelle(g, x, y1, y2, N, R, w) {
    var M = 40, tot = N * M, del = [], tras = [], brillo = [], reflejo = [], a = null, b = null, c = null, e = null, i;
    for (i = 0; i <= tot; i++) {
      var th = 2 * Math.PI * i / M, cs = Math.cos(th), p = [x + R * cs, y1 + (y2 - y1) * i / tot], frente = Math.sin(th) >= -0.02;
      if (frente) { if (!a) del.push(a = []); a.push(p); b = null; } else { if (!b) tras.push(b = []); b.push(p); a = null; }
      if (frente && cs > -.82 && cs < .12) { if (!c) brillo.push(c = []); c.push(p); } else c = null;
      if (frente && cs > .5 && cs < .86) { if (!e) reflejo.push(e = []); e.push(p); } else e = null;
    }
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2c363e', 'stroke-width': w + .6, 'stroke-linecap': 'round' }, g); });
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#66727c', 'stroke-width': Math.max(.8, w - .5), 'stroke-linecap': 'round' }, g); });
    el('path', { d: 'M' + (x + R) + ' ' + y1 + ' Q' + (x + R) + ' ' + (y1 - 5) + ' ' + (x + 2) + ' ' + (y1 - 5), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (x + R) + ' ' + y2 + ' Q' + (x + R) + ' ' + (y2 + 4) + ' ' + (x + 2) + ' ' + (y2 + 3), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    anilla(g, x, y1 - 9.5, 5, w * .9); anilla(g, x, y2 + 7.5, 5, w * .9);
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2a343c', 'stroke-width': w + .9, 'stroke-linecap': 'round' }, g); });
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#8e9aa4', 'stroke-width': w, 'stroke-linecap': 'round' }, g); });
    reflejo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#c5ced5', 'stroke-width': w * .4, 'stroke-linecap': 'round' }, g); });
    brillo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#fbfcfd', 'stroke-width': w * .46, 'stroke-linecap': 'round', transform: 'translate(0 -.35)' }, g); });
  }

  function nuez(g, cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2, i;
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAlu)', stroke: '#55616b' }, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAluH)', opacity: .35 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + 1.6) + ' H' + (x + w - 5), stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .9 }, g);
    el('path', { d: 'M' + (x + 1.6) + ' ' + (y + 5) + ' V' + (y + h - 5), stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .55 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + h - 1.6) + ' H' + (x + w - 5), stroke: '#3b464f', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .45 }, g);
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 5.2, fill: 'url(#gPomo)', stroke: '#12171b', 'stroke-width': .7 }, g);
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 2.1, fill: '#0e1215' }, g);
    el('rect', { x: cx + w / 2, y: cy - 4.5, width: 15, height: 9, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .7 }, g);
    for (i = 0; i < 5; i++) el('line', { x1: cx + w / 2 + 2 + i * 2.8, y1: cy - 4.2, x2: cx + w / 2 + 3 + i * 2.8, y2: cy + 4.2, stroke: '#3d4852', 'stroke-width': .6, opacity: .7 }, g);
    el('rect', { x: cx + w / 2 + 14, y: cy - 12.5, width: 10.5, height: 25, rx: 3.2, fill: 'url(#gPomo)', stroke: '#0e1215', 'stroke-width': .8 }, g);
    for (i = 0; i < 7; i++) el('line', { x1: cx + w / 2 + 15, y1: cy - 9.6 + i * 3.2, x2: cx + w / 2 + 23.5, y2: cy - 9.6 + i * 3.2, stroke: '#000', 'stroke-width': .7, opacity: .45 }, g);
  }

  function cilindro(g, x, y, mat, h, etiqueta) {
    var d = MAT_DIB[mat], t = y + 16, b = t + h, mm, i;
    anilla(g, x, y + 8, 5, 2.2);
    el('rect', { x: x - 3, y: y + 12.5, width: 6, height: 4, fill: 'url(#gAlC)', stroke: '#3f4950', 'stroke-width': .5 }, g);
    el('rect', { x: x - CW / 2, y: t, width: CW, height: h, rx: 3, fill: d.f, stroke: d.borde, 'stroke-width': .9 }, g);
    if (mat === 'haya') for (i = 0; i < 7; i++) el('path', { d: 'M' + (x - CW / 2 + 5 + i * 9) + ' ' + (t + 2) + ' C' + (x - CW / 2 + 8 + i * 9) + ' ' + (t + h * .35) + ' ' + (x - CW / 2 + 2 + i * 9) + ' ' + (t + h * .7) + ' ' + (x - CW / 2 + 6 + i * 9) + ' ' + (b - 2), fill: 'none', stroke: '#7a4f26', 'stroke-width': .7, opacity: .28 }, g);
    el('rect', { x: x - CW / 2 + .6, y: t + .5, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#fff', opacity: d.luz }, g);
    el('rect', { x: x - CW / 2 + .6, y: b - 3.9, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#0d1216', opacity: .3 }, g);
    for (mm = 10; mm * K < h - 2; mm += 10) {
      var yy = b - mm * K;
      el('line', { x1: x - CW / 2 + .8, y1: yy, x2: x + CW / 2 - .8, y2: yy, stroke: d.raya, 'stroke-width': .8, opacity: .7 }, g);
      el('line', { x1: x - CW / 2 + .8, y1: yy + 1, x2: x + CW / 2 - .8, y2: yy + 1, stroke: '#fff', 'stroke-width': .6, opacity: mat === 'pvc' ? .25 : .6 }, g);
    }
    el('rect', { x: x - CW / 2 + 13, y: t + 5, width: 2, height: Math.max(2, h - 10), fill: '#fff', opacity: mat === 'pvc' ? .18 : .5 }, g);
    if (etiqueta) {
      var largo = String(etiqueta).length > 1, ry = Math.min(t + 12, t + h / 2);
      el(largo ? 'rect' : 'circle', largo ? { x: x + 4, y: ry - 7.5, width: 24, height: 15, rx: 7.5, fill: 'none', stroke: d.aro, 'stroke-width': .8, opacity: .8 } : { cx: x + 16, cy: ry, r: 7.5, fill: 'none', stroke: d.aro, 'stroke-width': .8, opacity: .8 }, g);
      txt(g, x + 16, ry + 5, String(etiqueta), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: d.letra });
    }
  }

  // Dinamómetro de tubo de metacrilato: muelle a la vista, índice rojo y escala impresa en una banda.
  // Brazo y nuez sobre la varilla; el cilindro cuelga del gancho.
  function dibujarDin() {
    var g = capa.din; vaciar(g);
    var A = lab.A, tt = A + 31, tb = A + 190, yi = yIndice(), yF = function (f) { return A + 86 + f * PXN; };
    el('rect', { x: SX - 12, y: A, width: RX - 12 - SX + 20, height: 14, rx: 7, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .9 }, g);
    el('path', { d: 'M' + SX + ' ' + (A + 13) + ' V' + (A + 19), stroke: '#27313a', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + SX + ' ' + (A + 13) + ' V' + (A + 19), stroke: '#9aa5ae', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    el('rect', { x: RX - 12, y: A + 26, width: 24, height: 7, fill: '#10181f', opacity: .2 }, g);
    nuez(g, RX, A + 7, 48, 38);
    anilla(g, SX, A + 24, 5, 2.2);
    var gt = el('g', { filter: 'url(#fMuro)' }, g);
    el('rect', { x: SX - TW, y: tt + 10, width: TUBO, height: tb - tt - 10, fill: '#e8f0f4', opacity: .45 }, gt);
    muelle(g, CX, tt + 20, yi - 6, 16, 8.3, 2.2);
    el('rect', { x: CX - 1.5, y: yi, width: 3, height: 116, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .5 }, g);
    el('rect', { x: SX - TW + 3, y: yi - 2.6, width: RUL - (SX - TW + 3), height: 5.2, rx: 1.5, fill: 'url(#gIndice)', stroke: '#6d120c', 'stroke-width': .5 }, g);
    el('rect', { x: SX - TW, y: tt + 10, width: TUBO, height: tb - tt - 10, fill: 'url(#gVidrio)' }, g);
    el('line', { x1: SX - TW + .6, y1: tt + 10, x2: SX - TW + .6, y2: tb, stroke: '#5f7d92', 'stroke-width': 1.1 }, g);
    el('line', { x1: SX + TW - .6, y1: tt + 10, x2: SX + TW - .6, y2: tb, stroke: '#55748a', 'stroke-width': 1.1 }, g);
    var bx = RUL, bw = SX + TW - 3 - RUL, c;
    el('rect', { x: bx, y: tt + 14, width: bw, height: tb - tt - 18, fill: '#fbfbf7', opacity: .96 }, g);
    el('line', { x1: bx, y1: tt + 14, x2: bx, y2: tb - 4, stroke: '#c9cfc6', 'stroke-width': .8 }, g);
    for (c = 0; c <= 120; c += 5) {
      var y = yF(c / 100), len = c % 50 === 0 ? 13 : c % 10 === 0 ? 9 : 5;
      el('line', { x1: bx, y1: y, x2: bx + len, y2: y, stroke: '#14202b', 'stroke-width': c % 50 === 0 ? 1.4 : c % 10 === 0 ? 1.05 : .75 }, g);
      if (c % 50 === 0) txt(g, bx + bw - 1, y + (c ? 5 : 11), c ? coma(c / 100, 1) : '0', { 'font-size': 15, 'font-weight': 650, fill: '#14202b', 'text-anchor': 'end', 'letter-spacing': -.8 });
    }
    txt(g, bx + bw - 1, tt + 31, 'N', { 'font-size': 15, 'font-weight': 650, fill: '#3a4855', 'text-anchor': 'end' });
    [tt, tb].forEach(function (y) {
      el('rect', { x: SX - TW - 2, y: y, width: TUBO + 4, height: 12, rx: 2.5, fill: 'url(#gAlC)', stroke: '#4b555e', 'stroke-width': .8 }, g);
      el('line', { x1: SX - TW, y1: y + 1.4, x2: SX + TW, y2: y + 1.4, stroke: '#fff', 'stroke-width': 1, opacity: .7 }, g);
    });
    el('rect', { x: SX - 3, y: tt - 2, width: 6, height: 4, fill: 'url(#gAlC)', stroke: '#4b555e', 'stroke-width': .5 }, g);
    var hy = yi + 116;
    el('path', { d: 'M' + CX + ' ' + hy + ' V' + (hy + 3), stroke: '#4d5963', 'stroke-width': 3 }, g);
    anilla(g, CX, hy + 8, 5, 2.2);
    // etiqueta atada al tapón inferior
    var ty = tb + 16;
    el('path', { d: 'M' + (SX - TW) + ' ' + (tb + 6) + ' Q' + (SX - TW - 6) + ' ' + (tb + 10) + ' ' + (SX - TW - 4) + ' ' + ty, fill: 'none', stroke: '#7d7867', 'stroke-width': .9 }, g);
    var tg = el('g', { transform: 'rotate(-4 ' + (SX - TW - 56) + ' ' + (ty + 14) + ')' }, g);
    el('path', { d: 'M' + (SX - TW - 2) + ' ' + (ty - 2) + ' h-66 v34 h66 l5 -17 z', fill: '#f6efd9', stroke: '#b9ae88', 'stroke-width': .8, filter: 'url(#fHoja)' }, tg);
    txt(tg, SX - TW - 35, ty + 12, _t('Muelle 4'), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#14202b' });
    txt(tg, SX - TW - 35, ty + 27, 'k = 25,0 N/m', { 'text-anchor': 'middle', 'font-size': 11, fill: '#14202b' });
    // foco del teclado
    if (dinFoco) el('rect', { x: SX - TW - 8, y: Math.max(-2, tt - 8), width: TUBO + 16, height: tb - Math.max(-2, tt - 8) + 20, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, g);
    // cilindro colgado: fuera del líquido, normal; dentro, visto a través del líquido (un poco más ancho)
    if (lab.colgado) {
      var c2 = cil(), yN = yNivel();
      $('#cSobreR').setAttribute('height', yN + 200);
      $('#cBajoR').setAttribute('y', yN); $('#cBajoR').setAttribute('height', Math.max(0, FONDO + 4 - yN));
      var gc = el('g', { 'clip-path': 'url(#cSobre)' }, g); cilindro(gc, CX, lab.ya, c2.mat, c2.hp, etiquetaCil(st.cil));
      var gb = el('g', { 'clip-path': 'url(#cBajo)' }, g), gbs = el('g', { transform: 'translate(' + VX + ' 0) scale(1.1 1) translate(' + (-VX) + ' 0)' }, gb);
      cilindro(gbs, CX, lab.ya, c2.mat, c2.hp, etiquetaCil(st.cil));
    }
  }


  // ---------- Envoltorio ----------

  LAB.dinamometroArquimedes = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, SX, 0); instalarDefs(); liquidoDe(o);
    lab = { A: 0, F: o.fuerza || 0, colgado: false };
    capa.din = el('g', {}, g);
    dibujarDin();
    if (o.cilindro) { var c = o.cilindro; cilindro(capa.din, CX, yIndice() + 116 + 10, c.mat || 'al', c.h || 80, c.etiqueta); }
    return g;
  };


})();
