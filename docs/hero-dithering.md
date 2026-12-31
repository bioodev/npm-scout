# Fondo animado del inicio (tramado de diamantes)

El inicio tiene un fondo WebGL que dibuja un tramado ordenado (dithering Bayer) en forma de
diamantes, animado con ruido fractal y con ondas que salen de cada clic.

## Piezas

- `src/components/ThreeShader.astro`: crea el `div#hero_bg` y carga el script. Props: `shape`
  (`square`, `circle`, `triangle`, `diamond`), `pixelSize` y `ink` (color).
- `src/scripts/diamond-dithering.ts`: crea un renderer de Three.js sobre un canvas WebGL2, un plano
  a pantalla completa con un `ShaderMaterial`, y el bucle de animación.
- `src/shaders/vertex.glsl` y `src/shaders/fragment.glsl`: el shader de vértices es trivial; el de
  fragmentos hace todo el trabajo.

## Uniforms

| Uniform | Uso |
|---|---|
| `uResolution` | Tamaño del canvas en píxeles; se actualiza en `resize`. |
| `uTime` | Tiempo en segundos para animar el ruido y las ondas. |
| `uColor` | Color de la tinta; cambia con el tema: musgo `#2F5D50` en claro y `#6FA595` en oscuro (`updateThemeColors` en `diamond-dithering.ts`; el valor inicial sale de `ink` en `ThreeShader.astro`). |
| `uShapeType` | 0 cuadrado, 1 círculo, 2 triángulo, 3 diamante. |
| `uPixelSize` | Tamaño de cada celda del tramado. |
| `uClickPos[10]`, `uClickTimes[10]` | Posición e instante de los últimos 10 clics (búfer circular). |

## Ciclo de vida con ClientRouter

El layout usa `ClientRouter`, así que la página no se recarga al navegar. El script registra
`astro:before-swap` para destruir el renderer (animación, listeners y canvas) y `astro:page-load`
para recrearlo cuando la página entrante contiene `#hero_bg`. `init` es idempotente: si el módulo se
evalúa después de `astro:page-load`, también inicia.

## Cómo se forma la imagen

1. La pantalla se divide en celdas de `uPixelSize`.
2. Un ruido fractal (FBM) animado con `uTime` da un valor de brillo por celda.
3. Cada onda de clic suma un anillo que crece con el tiempo y se atenúa con la distancia y la edad.
4. El brillo se compara con una matriz Bayer 8x8 para decidir si la celda se enciende.
5. La celda encendida se recorta con la máscara de la forma elegida (diamante por defecto).

## Ajustes habituales

- Más grano o menos: `pixelSize` en `index.astro`.
- Otra forma: `shape`.
- Velocidad, grosor y duración de las ondas: constantes al inicio de `fragment.glsl`.
- El canvas requiere WebGL2; si no hay soporte, el script sale sin dibujar.
- El bundle de Three.js pesa ~490 kB (127 kB gzip); cargarlo de forma diferida sería una mejora.
