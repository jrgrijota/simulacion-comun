// ═══════════════════════════════════════════════════════════════════
//  AVISO «GIRA EL MÓVIL» DE SIMULACIENCIA · v1 (28 de diciembre de 2026)
//
//  Con el móvil en vertical, una píldora discreta abajo invita a girarlo
//  para ver la simulación más grande. No necesita nada más: lo carga
//  escena-comun.js (y el kit de las prácticas) o una etiqueta <script>.
//
//  · Solo en pantallas táctiles en vertical de 760 px de ancho o menos.
//  · Sale a los 1,5 s, se va sola a los 8 s y al girar el móvil.
//  · Con la ✕ no vuelve a salir en esa simulación; sin pulsarla, sale
//    como mucho en 3 visitas (localStorage «sc-aviso-girar»).
//  · Idioma: el de ?lang= (es, en, ca, va, eu, gl, pt).
// ═══════════════════════════════════════════════════════════════════
(function () {
    if (window.__avisoGirar) return;
    window.__avisoGirar = true;
    if (!window.matchMedia) return;
    var MQ = '(orientation: portrait) and (max-width: 760px) and (pointer: coarse)';
    var CLAVE = 'sc-aviso-girar';
    var VECES = 3;

    var TEXTOS = {
        es: ['Gira el móvil para verla más grande', 'Cerrar'],
        en: ['Turn your phone sideways to see it bigger', 'Close'],
        ca: ['Gira el mòbil per veure-la més gran', 'Tanca'],
        va: ['Gira el mòbil per a vore-la més gran', 'Tanca'],
        eu: ['Biratu mugikorra handiago ikusteko', 'Itxi'],
        gl: ['Xira o móbil para vela máis grande', 'Pechar'],
        pt: ['Gire o celular para ver maior', 'Fechar']
    };
    var lang = (window.i18n && window.i18n.lang) || new URLSearchParams(location.search).get('lang');
    var tx = TEXTOS[lang] || TEXTOS.es;

    function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
    function guardar(o) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) { /* sin almacenamiento */ } }

    var estado = leer();
    if (estado.cerrado || (estado.veces || 0) >= VECES) return;

    var mq = window.matchMedia(MQ);
    var caja = null, temporizador = null, contado = false;

    function estilos() {
        var css = document.createElement('style');
        css.textContent =
            '.sc-girar{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483000;' +
            'transform:translate(-50%,12px);opacity:0;transition:opacity .3s,transform .3s;display:flex;align-items:center;gap:10px;' +
            'width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 6px 8px 14px;border-radius:999px;' +
            'background:rgba(20,24,34,.97);color:#fff;font-weight:600;font-size:15px;line-height:1.25;font-family:inherit;' +
            'box-shadow:0 6px 22px rgba(0,0,0,.28);pointer-events:auto}' +
            '.sc-girar.visible{opacity:1;transform:translate(-50%,0)}' +
            '.sc-girar svg{flex:none;width:24px;height:24px;animation:sc-girar-mov 2.4s ease-in-out infinite;transform-origin:50% 50%}' +
            '.sc-girar span{flex:1 1 auto}' +
            '.sc-girar button{flex:none;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.14);' +
            'color:#fff;font:600 16px/32px system-ui,sans-serif;cursor:pointer}' +
            '.sc-girar button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
            '@keyframes sc-girar-mov{0%,30%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}' +
            '@media (prefers-reduced-motion: reduce){.sc-girar,.sc-girar svg{transition:none;animation:none}}';
        document.head.appendChild(css);
    }

    function crear() {
        estilos();
        caja = document.createElement('div');
        caja.className = 'sc-girar';
        caja.setAttribute('role', 'status');
        caja.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
            '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3"/></svg>' +
            '<span></span><button type="button">✕</button>';
        caja.querySelector('span').textContent = tx[0];
        var b = caja.querySelector('button');
        b.setAttribute('aria-label', tx[1]);
        b.title = tx[1];
        b.addEventListener('click', function () {
            estado.cerrado = true;
            guardar(estado);
            ocultar(true);
        });
        document.body.appendChild(caja);
    }

    function mostrar() {
        if (!mq.matches || estado.cerrado) return;
        if (!caja) crear();
        if (!contado) { contado = true; estado.veces = (estado.veces || 0) + 1; guardar(estado); }
        caja.style.display = '';
        requestAnimationFrame(function () { caja.classList.add('visible'); });
        clearTimeout(temporizador);
        temporizador = setTimeout(function () { ocultar(false); }, 8000);
    }

    function ocultar(quitar) {
        clearTimeout(temporizador);
        if (!caja) return;
        caja.classList.remove('visible');
        var c = caja;
        setTimeout(function () { if (quitar) { c.remove(); caja = null; } else c.style.display = 'none'; }, 320);
    }

    function cambio() { if (!mq.matches) ocultar(false); }
    if (mq.addEventListener) mq.addEventListener('change', cambio); else if (mq.addListener) mq.addListener(cambio);

    function empezar() { setTimeout(mostrar, 1500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', empezar); else empezar();
})();
