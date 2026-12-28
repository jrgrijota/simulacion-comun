# simulacion-comun

Almacén común de SimulaCiencia: las piezas que comparten todas las simulaciones, en un solo sitio.
Se sirven desde GitHub Pages en `https://simulaciencia.es/simulacion-comun/v1/…`.

## Cómo se usa en una simulación

En lugar de llevar su propia copia, la simulación enlaza la pieza del almacén:

```html
<script src="https://simulaciencia.es/simulacion-comun/v1/i18n.js"></script>
<script src="https://simulaciencia.es/simulacion-comun/v1/p5.min.js"></script>
<script src="https://simulaciencia.es/simulacion-comun/v1/estadisticas.js" data-sim="sim-NOMBRE"></script>
<script src="https://simulaciencia.es/simulacion-comun/v1/sello.js" data-contenedor="…" data-esquina="br"></script>
```

Los diccionarios de cada simulación (`js/i18n-xx.js`) siguen en su repo y se cargan antes de `i18n.js`, como ahora.
Una simulación se pasa al almacén solo cuando se toca por otro motivo, y se prueba antes de publicarla.

## Versiones

| Carpeta | Contenido | Estado |
|---|---|---|
| `v1/` | sello, motor de idiomas (7 idiomas), estadísticas, p5.js 1.9.0 y módulo común de escena v1.4 (móvil en horizontal) (escena-comun js/css, arranque, dibujo, retos) y aviso «gira el móvil» (`aviso-girar.js`, lo carga escena-comun) | En uso |

Reglas:
- Un arreglo que no cambia cómo se usa una pieza (un texto, un idioma nuevo, una red social) se hace **dentro de la misma versión** y llega a todas las simulaciones que la usan en unos 10 minutos.
- Un cambio que podría romper algo va a **una versión nueva** (`v2/`). Cada simulación pasa a ella cuando se ha probado. Las carpetas antiguas no se borran mientras alguna simulación las use.
- Los originales de trabajo siguen en `/mnt/project-files/estilo/escena-comun/`; `herramientas/comprobar.sh` dice qué copias están desfasadas.

## Licencias

Código de SimulaCiencia: MIT (ver `LICENSE`). `p5.min.js`: p5.js, licencia LGPL 2.1 (https://p5js.org).
