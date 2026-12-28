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

### Prácticas de laboratorio

Las prácticas cargan además su kit de laboratorio. El orden de las hojas importa: primero la común, luego los añadidos de la práctica y, la última, la del móvil girado.

```html
<link rel="stylesheet" href="https://simulaciencia.es/simulacion-comun/v1/laboratorio/laboratorio.css">
<link rel="stylesheet" href="css/practica.css">
<link rel="stylesheet" href="https://simulaciencia.es/simulacion-comun/v1/laboratorio/laboratorio-horizontal.css">
…
<script src="https://simulaciencia.es/simulacion-comun/v1/laboratorio/material/fondo-disolucion.js"></script>
<script src="https://simulaciencia.es/simulacion-comun/v1/laboratorio/kit.js"></script>
```

- `laboratorio/laboratorio.css`: temas, cabecera, banco, guion, cuaderno, tablas, móvil y sello de todas las prácticas.
- `laboratorio/laboratorio-horizontal.css`: móvil en horizontal (banco entero a la izquierda, guion y cuaderno a la derecha). Va después de `css/practica.css` para mandar sobre los añadidos de cada práctica.
- `laboratorio/kit.js`: material común en SVG (`window.KIT`): degradados, sombras, lupa con su recuadro guía, manómetros de aguja y digital, jeringa, llaves, barómetro, placa calefactora, termómetro, vidrio, cronómetro, gráfica y puntos. El material propio de cada práctica (óptica, MRUA, valoración…) sigue en su repo y se carga después.
- `laboratorio/material/*.js`: la biblioteca de material de laboratorio (`window.LAB`), cada pieza en su archivo, tal cual está en `/mnt/project-files/estilo/materiales-laboratorio/` (hoja de contacto y normas allí).
Una simulación se pasa al almacén solo cuando se toca por otro motivo, y se prueba antes de publicarla.

## Versiones

| Carpeta | Contenido | Estado |
|---|---|---|
| `v1/` | sello, motor de idiomas (7 idiomas), estadísticas, p5.js 1.9.0, módulo común de escena v1.4 (móvil en horizontal) (escena-comun js/css, arranque, dibujo, retos), kit de las prácticas de laboratorio (`laboratorio/`: hojas, material SVG y biblioteca de material) y aviso «gira el móvil» (`aviso-girar.js`, lo cargan escena-comun y el kit) | En uso |

Reglas:
- Un arreglo que no cambia cómo se usa una pieza (un texto, un idioma nuevo, una red social) se hace **dentro de la misma versión** y llega a todas las simulaciones que la usan en unos 10 minutos.
- Un cambio que podría romper algo va a **una versión nueva** (`v2/`). Cada simulación pasa a ella cuando se ha probado. Las carpetas antiguas no se borran mientras alguna simulación las use.
- Los originales de trabajo siguen en `/mnt/project-files/estilo/escena-comun/`; `herramientas/comprobar.sh` dice qué copias están desfasadas.

## Licencias

Código de SimulaCiencia: MIT (ver `LICENSE`). `p5.min.js`: p5.js, licencia LGPL 2.1 (https://p5js.org).
