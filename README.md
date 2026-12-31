<p align="center">
  <img src="docs/img/logo.svg" alt="Logo de npm Scout: brújula con aguja en forma de caret" width="96" height="96">
</p>

<h1 align="center">npm·scout</h1>

<p align="center"><strong>Elige dependencias con datos, no con hype.</strong><br>
<em>Pick dependencies on data, not hype.</em></p>

npm Scout es una web para comparar paquetes npm lado a lado antes de elegir una dependencia. Reúne en
una sola tabla datos que hoy están repartidos en varios sitios: descargas, estrellas e issues de
GitHub, tamaño, licencia, uso en CDN, seguridad y vulnerabilidades. Está pensada para personas que
desarrollan en JavaScript o TypeScript y quieren decidir con datos y no solo por costumbre.

![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)
![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Sitio estático](https://img.shields.io/badge/sitio-est%C3%A1tico-2ea44f)
![Netlify](https://img.shields.io/badge/desplegado%20en-Netlify-00C7B7?logo=netlify&logoColor=white)

**Demo:** https://npm-scout.netlify.app

## Capturas

![Portada con el buscador escribiendo «zustand» y sugerencias de paquetes](docs/img/portada.png)

![Comparación de hono, fastify y express en tema claro](docs/img/comparacion.png)

| Tema oscuro | Menú Compartir | Móvil (390 px) |
|---|---|---|
| ![Comparación en tema oscuro](docs/img/comparacion-oscuro.png) | ![Menú Compartir abierto](docs/img/compartir.png) | ![Comparación en un móvil](docs/img/movil.png) |

Imagen Open Graph generada en el build para una comparación curada:

![Imagen Open Graph de la comparación de frameworks backend](docs/img/og-ejemplo.png)

Más capturas (categoría con «En tendencia») en [docs/design.md](docs/design.md).

## Qué hace

- **Búsqueda con sugerencias.** Consulta el registry de npm desde el navegador y ordena con fuzzysort.
  En la portada el botón es «Comparar»; dentro de una comparación, «Agregar a la comparación»
  (hasta 8 paquetes). Cada sugerencia indica si ya está en la tabla.
- **Comparación en `/compare/a+b+c`.** Una tabla con descripción, licencia, estrellas, descargas
  (semana, mes y año), hits en jsDelivr, mantenimiento, última versión y fecha, tamaño min+gzip
  (bundlejs) y publicado (registry), vulnerabilidades (OSV), OpenSSF Scorecard (0-10), JSR y palabras
  clave. Marca con una insignia al mejor de cada métrica. Acepta paquetes con scope
  (`@tanstack/react-query`) y la variante `/compare/?p=a+b`. Muestra «Usado por» (paquetes y
  repositorios dependientes) y avisa si el repositorio está archivado.
- **Comparaciones curadas prerenderizadas.** Las 12 de `curated-comparisons.json` se generan como
  HTML estático con sus propias metas Open Graph.
- **Tendencias.** Gráfico de descargas semanales del último año y de hits de CDN (lightweight-charts).
- **En tendencia.** En `/explore` y en cada categoría: paquetes con mayor crecimiento de descargas,
  calculado en el build semanal (ver más abajo).
- **Compartir.** Menú con Web Share (si el navegador la ofrece), copiar enlace, código QR
  (descargable en PNG) y redes (X, LinkedIn, WhatsApp, Bluesky, Reddit, Telegram), en comparaciones
  y categorías.
- **Imágenes Open Graph.** Una por categoría y una por comparación curada, generadas en el build con
  satori y resvg. Las comparaciones no curadas usan la imagen genérica.
- **Transiciones de página** con `ClientRouter` de Astro: fundido corto en el contenido, navbar y
  pie persistentes; se desactivan con `prefers-reduced-motion`.
- **README en un modal**, renderizado con react-markdown.
- **Explorar.** 10 categorías y 20 subcategorías curadas a mano (`src/data/categories.json`) y 12
  comparaciones sugeridas (`src/data/curated-comparisons.json`).
- **Interfaz en inglés y español**, con tema claro y oscuro.

## Fuentes de datos

Todas se consultan desde el navegador (CORS abierto) y cada una que falle deja su celda en N/A:

| Dato | Fuente |
|---|---|
| Búsqueda, metadatos, tamaño publicado | registry de npm (respaldo: npmmirror) |
| Descargas y tendencias | api.npmjs.org (`range/last-year`) |
| Tamaño min+gzip | bundlejs (deno.bundlejs.com) |
| Estrellas, forks, issues, repositorio archivado | API de GitHub (respaldos: deps.dev y repos.ecosyste.ms) |
| Usado por (paquetes y repos dependientes) | packages.ecosyste.ms |
| Salud del repositorio | OpenSSF Scorecard |
| Vulnerabilidades | OSV |
| Hits de CDN | jsDelivr |
| JSR | api.jsr.io |
| Fecha de publicación | deps.dev |

Se quitaron npms.io (sin actualizar desde 2023), Bundlephobia, PackagePhobia, Snyk, npm-compare y
Best of JS.

## Arquitectura

![Diagrama de arquitectura de npm Scout](docs/img/arquitectura.svg)

El diagrama se genera con [Trama](https://github.com/bioodev/trama) desde [docs/arquitectura.trama](docs/arquitectura.trama).

Sitio 100 % estático (Astro, sin adaptador ni funciones). Las islas React llaman a la capa de datos
`src/lib/data/`, que consulta las fuentes públicas con un timeout de 6 s por llamada y guarda cada
paquete en `localStorage` 24 h. Una **instantánea semanal** (`scripts/build-snapshot.mjs`) corre
antes de `astro build`, genera `src/data/snapshot.json` (y `public/snapshot.json`) y la UI la usa
como dato inicial mientras llegan los datos en vivo. Detalle en [docs/architecture.md](docs/architecture.md).

### En tendencia: cómo se calcula

El script reúne, por subcategoría, los paquetes curados y candidatos del registry por palabra clave
(`trendingKeywords` en `categories.json`, máximo 300 candidatos). Descarta los que tienen menos de
2.000 descargas semanales o sin publicar en un año, y ordena por crecimiento de descargas de las
últimas 4 semanas frente a las 4 anteriores. El cambio de estrellas (deps.dev) se calcula contra la
instantánea publicada antes (`SNAPSHOT_PREVIOUS_URL`, por defecto
`https://npm-scout.netlify.app/snapshot.json`), así que **el Δ de estrellas aparece desde la segunda
instantánea**. Si no hay datos, la sección se oculta.

## Decisiones de diseño

Por qué es estático:

- **Costo cero.** Netlify sirve archivos; no hay servidor, funciones ni base de datos que mantener.
- **Sin secretos.** No hay claves ni variables de entorno. Las fuentes se consultan desde el
  navegador de cada visitante (sin token de GitHub).
- **Caché local.** Cada paquete se guarda 24 h en `localStorage`; si una fuente falla, la celda
  muestra N/A y el resto sigue.
- **Instantánea semanal.** Un script precalcula los datos curados y las tendencias en el build y la
  UI los usa como dato inicial. Un workflow reconstruye el sitio cada lunes.

El plan de la migración está en [docs/plans/2026-12-30-plan-sitio-estatico.md](docs/plans/2026-12-30-plan-sitio-estatico.md).
Análisis de herramientas y cambios: [docs/analisis/](docs/analisis/).

## Requisitos

- Node.js 22.
- Acceso a internet. No hace falta ninguna clave ni variable de entorno.

## Instalación y uso

```bash
npm install
npm run dev          # http://localhost:4321 (sin instantánea: todo se pide en vivo)
npm run snapshot     # genera src/data/snapshot.json (unos 6 minutos)
npm run build        # instantánea (reutiliza la publicada si tiene < 6 días) + salida estática en dist/
SNAPSHOT_FORCE=1 npm run snapshot   # regenera la instantánea (~8 min, limitado por el 429 de npm)
```

`npm run build` nunca falla por la instantánea: si no se puede generar, escribe una vacía.

### Despliegue estático (Netlify)

`netlify.toml`: `npm run build`, carpeta `dist`, Node 22. `public/_redirects` contiene
`/compare/*  /compare/  200`, de modo que `/compare/zustand+jotai` sirve la página estática y el
cliente lee los paquetes de la URL (válido también en Cloudflare Pages). Sin ese rewrite funciona
`/compare/?p=zustand+jotai`.

El workflow `.github/workflows/weekly-rebuild.yml` (lunes 06:00 UTC y manual) llama al build hook de
Netlify guardado en el secreto `NETLIFY_BUILD_HOOK`; si el secreto no existe, avisa y termina bien.

## Estructura

```
src/
├── pages/            # Rutas Astro: inicio, /compare/ (genérica + curadas prerenderizadas), /explore, /og/*.png
├── components/react/ # Islas React (tabla, búsqueda, gráficos, tendencias, README, idioma)
├── components/       # ThreeShader.astro: fondo animado del inicio
├── lib/data/         # Capa de datos del navegador: fuentes, caché, tipos
├── lib/              # snapshot.ts (carga segura), packages.ts (URLs), react-query.ts
├── scripts/, shaders/# Efecto de tramado (Three.js + GLSL)
├── data/             # Categorías y comparaciones curadas (JSON); snapshot.json (generado)
└── i18n/, stores/    # Traducciones EN/ES y estado con Nanostores
scripts/              # build-snapshot.mjs (instantánea), build-og.mjs, build-icons.sh, fonts/ (TTF OFL)
docs/                 # Documentación, diagrama e imágenes
```

## Pruebas

No hay pruebas automatizadas. Verificado a mano: `npm run build`, `npx tsc --noEmit` y recorrido en
navegador (búsqueda, `zustand+jotai`, `@tanstack/react-query+swr`, paquete inexistente, gráfica de
tendencias, consola sin errores).

## Límites

- **Sin "paquetes relacionados"**: la única fuente (npm-compare) no tiene CORS.
- **npms.io eliminado**: no hay puntuación de mantenimiento; se deduce de la fecha de la última versión.
- **Cupo de GitHub: 60 peticiones/hora por visitante.** Si se agota se usa deps.dev y después
  repos.ecosyste.ms (estrellas, forks e issues; la licencia viene del registry).
- **Estrellas según el repositorio declarado.** Se toma el campo `repository` del paquete en npm.
  Si apunta a un repositorio distinto del esperado, las cifras corresponden a ese repositorio.
  Ejemplo: `prisma` declara `prisma/prisma-cli` (unas 27 estrellas), no `prisma/prisma`.
- **Textos de `<title>` y `description` en inglés, Open Graph en español.** El HTML estático no
  conoce el idioma del visitante; las metas Open Graph se escriben en español (`es_CL`).
- **Comparaciones no curadas**: usan la imagen Open Graph genérica y el canonical `/compare/`.
- **«Usado por» (ecosyste.ms).** La respuesta pesa ~100 kB por paquete y el servidor bloquea el
  User-Agent por defecto de curl o Node (responde 429 sin CORS); un navegador y el script del build envían uno propio.
  Con 200 sí envía `access-control-allow-origin: *`. Si falla o se agota el cupo anónimo (5.000/h por IP), la celda usa la
  instantánea o N/A. El build lo pide con concurrencia 2 y reintento con backoff ante 429.
- **Repositorio archivado**: se detecta con GitHub o repos.ecosyste.ms; con deps.dev (que no lo informa) se consulta
  ecosyste.ms solo para ese dato. La instantánea no lo trae.
- **bundlejs compila el paquete al vuelo** y a veces supera los 6 s: el tamaño min+gzip queda en N/A
  hasta reintentar (botón «Actualizar datos») o hasta la próxima instantánea.
- Las fuentes de terceros no tienen acuerdo de servicio. api.npmjs.org limita ráfagas con 429 (se
  reintenta una vez y las descargas se piden en bloque en el build).
- Datos de la instantánea: son de la última construcción semanal; los datos en vivo la reemplazan.
- Sin IA, sin base de datos, sin comparaciones guardadas.
- `npm audit` y OSV-Scanner reportan avisos en dependencias de Astro 5 que piden actualizaciones mayores
  (ver [`docs/analisis/2026-12-30-osv-scanner.md`](docs/analisis/2026-12-30-osv-scanner.md)). CI: `.github/workflows/osv-scanner.yml`;
  local: `npm run audit:osv` (requiere el binario `osv-scanner`).
- Aún no hay salida pensada para agentes de IA. Plan pendiente: exportar la comparación en Markdown y
  JSON, publicar `llms.txt` y una skill ([plan](docs/plans/2026-12-30-plan-salida-para-agentes.md)).

## Autoría

Enrique Fernández Mora ([@bioodev](https://github.com/bioodev)). Construido con agentes de IA.

## Licencia

MIT. Ver [LICENSE](LICENSE). Los datos mostrados pertenecen a sus respectivas fuentes (npm, GitHub,
jsDelivr, deps.dev, ecosyste.ms, OpenSSF, OSV, bundlejs, JSR).
