# Arquitectura

## Estado actual

Sitio 100 % estático generado con Astro 5 (sin adaptador ni funciones). El navegador consulta
directamente fuentes públicas con CORS; no hay servidor, API propia ni base de datos. Una
instantánea semanal precalcula datos de los paquetes curados y las tendencias. Sin pruebas
automatizadas. Decisión y motivos: [plan](plans/2026-12-30-plan-sitio-estatico.md).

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

## Componentes

| Componente | Ubicación | Función |
|---|---|---|
| Páginas Astro | `src/pages/` | `index`, `explore`, `explore/[category]` (getStaticPaths) y `compare/index` se prerenderizan. |
| Comparación | `src/pages/compare/index.astro`, `CompareApp.tsx` | Una página única; el cliente lee `location.pathname` (`/compare/a+b`) o `?p=a+b`. `public/_redirects`: `/compare/*  /compare/  200`. |
| Comparaciones curadas | `src/pages/compare/[...pkgs].astro`, `src/lib/curated.ts` | Prerender de `/compare/<a+b+c>/` solo para `curated-comparisons.json`, con `og:*` propios (descargas y estrellas de la instantánea). Las curadas pasan `initialPackages` a `CompareApp`: encabezado y tabla (con datos de la instantánea) salen en el HTML estático. El resto de URLs usa el rewrite genérico (h1 neutro + esqueleto de altura estable, `noindex`). En Netlify un archivo existente gana a una regla 200 sin `!` ([Rewrites y proxies, «Shadowing»](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)), por eso `public/_redirects` no lleva `!`. Las no curadas heredan las metas genéricas (`/og.png`, canonical `/compare/`); el `<title>` se actualiza en el cliente. |
| Imágenes OG | `src/lib/og.ts`, `src/pages/og/[...slug].png.ts`, `scripts/build-og.mjs` | satori + `@resvg/resvg-js`: `/og/explore/<categoría>.png` y `/og/compare/<id>.png` se generan en el build (< 100 KB c/u). `node scripts/build-og.mjs` regenera `public/og.png`. Fuentes TTF OFL en `scripts/fonts/` (satori no lee WOFF2; Inter se convirtió desde `@fontsource/inter`). |
| Íconos | `public/favicon.svg`, `scripts/build-icons.sh`, `scripts/icons/` | El script regenera `favicon.ico` (16/32/48), `apple-touch-icon.png`, `icon-192/512.png` e `icon-maskable-512.png` con `rsvg-convert` e ImageMagick; `site.webmanifest` enlazado en el `<head>`. |
| Compartir | `src/components/react/ShareMenu.tsx` | Menú en comparación y categorías: Web Share API si existe, copiar enlace (con respaldo `execCommand` y campo manual), código QR (`uqr` cargado con `import()` al abrir, `<dialog>`, descarga PNG) y redes (X, LinkedIn, WhatsApp, Bluesky, Reddit, Telegram). Lee la URL al actuar y registra sus listeners dentro de React, compatible con `ClientRouter`. |
| Capa de datos | `src/lib/data/` | `sources.ts` (una función por fuente), `http.ts` (`fetchJson`, timeout 6 s, un reintento ante 429), `cache.ts`, `index.ts` (`searchPackages`, `getPackageData`, `getTrends`). |
| Caché local | `src/lib/data/cache.ts` | localStorage por paquete, TTL 24 h, versión de esquema en la clave (`npm-scout:v1:`); tolera almacenamiento lleno o ausente. |
| Instantánea | `scripts/build-snapshot.mjs`, `src/lib/snapshot.ts` | Ver más abajo. |
| Islas React | `src/components/react/` | Tabla, búsqueda, gráficos, tendencias, modal de README, idioma y tema. |
| Estado cliente | `src/lib/react-query.ts`, `src/stores/` | TanStack Query y Nanostores (idioma). |
| Fondo animado | `src/components/ThreeShader.astro`, `src/scripts/`, `src/shaders/` | Ver [hero-dithering.md](hero-dithering.md). Se destruye en `astro:before-swap` y se recrea en `astro:page-load`. |
| Navegación | `src/layouts/Layout.astro`, `src/scripts/page-transitions.ts`, `src/styles/transitions.css` | `ClientRouter` (View Transitions): navbar y pie con `transition:persist`, fade en `<main>`, tema/idioma reaplicados en el swap, foco y anuncio del título. Las islas navegan con `navigate()` de `astro:transitions/client`. Ver [análisis](analisis/2026-12-30-transiciones-de-pagina.md). |

## Fuentes de datos (todas desde el navegador)

- **registry de npm** (`/<pkg>/latest`, búsqueda): versión, licencia, keywords, repositorio,
  `dist.unpackedSize` y `fileCount`. Respaldo: npmmirror. El README sale de jsDelivr y, si falla, del
  registry (se pide solo al abrir el modal).
- **api.npmjs.org** `range/last-year`: una llamada por paquete da descargas semana/mes/año y la
  tendencia semanal (la API responde 429 ante ráfagas).
- **bundlejs**: tamaño min y min+gzip (`size.rawUncompressedSize`, `rawCompressedSize`); puede tardar.
- **GitHub** `repos/<owner>/<repo>` (cupo de 60/h por visitante) con respaldo **deps.dev**
  `projects/github.com%2F<owner>%2F<repo>`; deps.dev también da la fecha de publicación de la versión.
- **ecosyste.ms repos** (`repos.ecosyste.ms/api/v1/hosts/GitHub/repositories/<owner>/<repo>`, CORS `*`):
  tercer respaldo de estrellas, forks e issues (GitHub -> deps.dev -> ecosyste.ms; `repoSource` indica
  cuál respondió) y fuente de `archived` (también viene de GitHub). Si el repo está archivado, la
  cabecera de la columna muestra «Repositorio archivado».
- **ecosyste.ms packages** (`packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/<pkg>`, CORS `*`
  en 200; scope como `@scope%2Fname` o `@scope/name`, ambos válidos): `dependent_packages_count` y
  `dependent_repos_count` -> fila «Usado por» (`dependents`). Respuesta de ~100 kB. Rechaza con 429 (sin
  CORS) los clientes con User-Agent por defecto; cupo anónimo 5.000/h por IP. Respaldo: instantánea.
- **OpenSSF Scorecard** (`score` 0-10) y **OSV** (`POST /v1/query`, cantidad de `vulns`).
- **jsDelivr** (hits anuales y tendencia) y **JSR** (paquete equivalente y puntuación).

Paquetes con scope: `@scope%2Fname` en el registry, ruta literal en el resto. Cada fuente que falla
devuelve `null` y la celda muestra N/A.

## Instantánea semanal

`scripts/build-snapshot.mjs` (Node 22, fetch nativo, concurrencia 4, timeouts de 6 s, tope de 9 min,
hasta 150 candidatos) se ejecuta al inicio de `npm run build`. Si la instantánea publicada en
`/snapshot.json` tiene menos de 6 días (`SNAPSHOT_MAX_AGE_DAYS`) se reutiliza tal cual y el build tarda
segundos; si no, o con `SNAPSHOT_FORCE=1`, se regenera (~8 min, casi todo espera por el 429 de
api.npmjs.org). Las descargas se piden en bloque (100 paquetes por consulta) y bundlejs no se consulta
en el build (lo pide el navegador). El script escribe `src/data/snapshot.json` y `public/snapshot.json` (ignorados por
git). Contiene `generatedAt`, los datos de los ~136 paquetes curados (estrellas por deps.dev, sin
GitHub) más `dependents` de ecosyste.ms (concurrencia 2, reintento con backoff ante 429; ~25 s extra en el build: 454 s antes y 498 s después en la medición del 2026-12-30, el resto es variación de api.npmjs.org), `starsIndex` y `trending`. Si falla, escribe `{generatedAt:null,packages:{}}` y sale con 0.
La UI la usa como `initialData` de TanStack Query y siempre revalida en segundo plano.

**En tendencia:** candidatos por palabra clave (`trendingKeywords` por subcategoría, búsqueda del
registry, máximo 300) más los curados; filtro de ≥ 2.000 descargas semanales (y ≥ 500 en el periodo
previo), sin publicar en un año descartado; orden por crecimiento de descargas (28 días frente a los 28
anteriores, consulta bulk de api.npmjs.org para no-scoped). El Δ de estrellas compara contra la
instantánea publicada antes (`SNAPSHOT_PREVIOUS_URL`, por defecto
`https://npm-scout.netlify.app/snapshot.json`; tolera 404), por eso aparece desde la segunda
instantánea. `explore` y `explore/[category]` ocultan la sección si no hay datos.

## Seguridad

- No hay secretos ni variables de entorno; el sitio no tiene backend.
- Las peticiones a GitHub van sin token desde el navegador de cada visitante.
- `.gitleaksignore` conserva la huella histórica de la clave pública de Algolia (ya no está en el código).

## Dependencias principales

Astro 5, `@astrojs/react`, React 19, TanStack Query 5, Nanostores, Tailwind CSS 4,
lightweight-charts, Three.js, react-markdown, fuzzysort, satori + `@resvg/resvg-js` (OG en el build) y `uqr` (QR en el cliente).

## Infraestructura

- **Netlify** (estático): `netlify.toml` con `npm run build`, `dist`, `NODE_VERSION=22`.
- **Rebuild semanal**: `.github/workflows/weekly-rebuild.yml` (lunes 06:00 UTC o manual) hace POST al
  build hook guardado en el secreto `NETLIFY_BUILD_HOOK`; sin secreto avisa y sale con 0.


## SEO y cabeceras

- `public/robots.txt` y `src/pages/sitemap.xml.ts` (portada, explore, categorías y comparaciones curadas; sin dependencia extra).
- `src/pages/404.astro` (Netlify la usa automáticamente), con `noindex`.
- `netlify.toml`: `/_astro/*` inmutable y cabeceras de seguridad básicas (`nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`).

## Por qué es estático

- **Costo cero.** Netlify sirve archivos; no hay servidor, funciones ni base de datos que mantener.
- **Sin secretos.** No hay claves ni variables de entorno. Las fuentes se consultan desde el
  navegador de cada visitante (sin token de GitHub).
- **Caché local.** Cada paquete se guarda 24 h en `localStorage`; si una fuente falla, la celda
  muestra N/A y el resto sigue.
- **Instantánea semanal.** Un script precalcula los datos curados y las tendencias en el build y la
  UI los usa como dato inicial. Un workflow reconstruye el sitio cada lunes.

El plan de la migración está en [docs/plans/2026-12-30-plan-sitio-estatico.md](plans/2026-12-30-plan-sitio-estatico.md).
Análisis de herramientas y cambios: [docs/analisis/](analisis/).

Se quitaron npms.io (sin actualizar desde 2023), Bundlephobia, PackagePhobia, Snyk, npm-compare y
Best of JS.
