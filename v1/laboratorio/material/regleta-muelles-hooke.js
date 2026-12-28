/*
 * ==============================================================
 *  Listón de pared con muelles colgados y etiquetas
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Ley de Hooke» (repo simulacion-practica-hooke, js/practica.js, fusionada el 2026-12-04)
 *  Llamada: LAB.regletaHooke(svgOGrupo, opciones)
 *
 *  Listón de haya atornillado a la pared con alcayatas de latón; de cada una cuelga un
 *  muelle con su etiqueta redonda de canto metálico. 172 px de ancho (3 muelles).
 *  (x, y): centro del listón.
 *  Opciones: muelles ([{id, k, l0}] en N/m y mm; por defecto A, B, C de la práctica),
 *  rotulo (texto encima; 'Muelles de práctica'), escala.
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

  function gancho(g, d) {
    el('path', { d: d, fill: 'none', stroke: '#4f3b0c', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: '#cfae58', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: '#fff3c4', 'stroke-width': .8, 'stroke-linecap': 'round', transform: 'translate(-.6 -.3)' }, g);
  }

  function dibujarRegleta() {
    var g = capa.regleta; vaciar(g);
    var y = 214;
    if (st.nivel === 'guiada') regletaIds = Object.keys(MUELLES.guiada).filter(function (k) { return k !== st.muelle; });
    else { var n = +st.muelle; regletaIds = [1, 2, 3].map(function (i) { return String((n - 1 + i) % 30 + 1); }); }
    // listón de haya atornillado a la pared, con alcayatas de latón
    el('rect', { x: 738, y: y - 9, width: 172, height: 16, rx: 2.5, fill: 'url(#gMadera)', stroke: '#74502a', 'stroke-width': .9 }, g);
    el('path', { d: 'M746 ' + (y - 3.5) + ' C790 ' + (y - 6) + ' 850 ' + (y - 1) + ' 902 ' + (y - 4) + ' M746 ' + (y + 2) + ' C800 ' + y + ' 860 ' + (y + 4) + ' 902 ' + (y + 1.5), fill: 'none', stroke: '#7c5226', 'stroke-width': .7, opacity: .3 }, g);
    el('line', { x1: 741, y1: y - 7.6, x2: 907, y2: y - 7.6, stroke: '#fff6dc', 'stroke-width': 1.3, opacity: .8 }, g);
    el('line', { x1: 741, y1: y + 5.7, x2: 907, y2: y + 5.7, stroke: '#4d3215', 'stroke-width': 1.2, opacity: .4 }, g);
    [746, 902].forEach(function (x) {
      el('circle', { cx: x, cy: y - 1, r: 3.2, fill: 'url(#gAlu)', stroke: '#55616b', 'stroke-width': .7 }, g);
      el('path', { d: 'M' + (x - 2) + ' ' + (y + 1) + ' L' + (x + 2) + ' ' + (y - 3) + ' M' + (x - 2) + ' ' + (y - 3) + ' L' + (x + 2) + ' ' + (y + 1), stroke: '#3d4852', 'stroke-width': .8 }, g);
    });
    regletaIds.forEach(function (id, i) {
      var x = 770 + 54 * i, d = st.nivel === 'guiada' ? MUELLES.guiada[id] : MUELLES.libre[id], a = aspecto(d), len = d.l0 * 2 - 10;
      var gg = el('g', { 'data-regleta': id }, g);
      if (st.nivel === 'libre') { gg.setAttribute('class', 'tocable'); gg.style.cursor = 'pointer'; }
      el('rect', { x: x - 26, y: y + 8, width: 52, height: len + 84, fill: 'transparent' }, gg);
      el('circle', { cx: x, cy: y + 1, r: 2.6, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .5 }, gg);
      gancho(gg, 'M' + x + ' ' + (y + 2) + ' V' + (y + 11) + ' Q' + x + ' ' + (y + 16.5) + ' ' + (x + 4.5) + ' ' + (y + 16) + ' Q' + (x + 7.5) + ' ' + (y + 15) + ' ' + (x + 7) + ' ' + (y + 12));
      muelle(gg, x, y + 24, y + 24 + len, a.N, a.R, { w: a.w });
      // etiqueta redonda con canto metálico, atada con hilo
      var ty = y + 62 + len;
      el('path', { d: 'M' + x + ' ' + (y + 36 + len) + ' Q' + (x + 3) + ' ' + (y + 43 + len) + ' ' + x + ' ' + (ty - 10), fill: 'none', stroke: '#7d7867', 'stroke-width': 1 }, gg);
      el('circle', { cx: x, cy: ty, r: 14, fill: 'url(#gBisel)', stroke: '#55616b', 'stroke-width': .7 }, gg);
      el('circle', { cx: x, cy: ty, r: 11.8, fill: '#fcfcf8', stroke: '#aab4bd', 'stroke-width': .6 }, gg);
      el('circle', { cx: x, cy: ty - 9.6, r: 1.5, fill: '#39434b' }, gg);
      txt(gg, x, ty + 6.2, id, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14202b' });
    });
    txt(g, 824, y - 20, st.nivel === 'libre' ? _t('Toca uno para colgarlo') : _t('Muelles de práctica'), { 'text-anchor': 'middle', 'font-size': 15, fill: '#3a4855' });
  }


  // ---------- Envoltorio ----------

  LAB.regletaHooke = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, 824, 214); instalarDefs();
    var lista = o.muelles || [{ id: 'A', k: 24, l0: 46 }, { id: 'B', k: 15, l0: 52 }, { id: 'C', k: 32, l0: 40 }];
    MUELLES = { guiada: { '__': {} }, libre: {} };
    lista.forEach(function (m) { MUELLES.guiada[m.id] = m; });
    st = { nivel: 'guiada', muelle: '__' };
    if (o.rotulo) MAPA['Muelles de práctica'] = o.rotulo;
    capa.regleta = el('g', { filter: 'url(#fMuro)' }, g);
    dibujarRegleta();
    return g;
  };


})();
