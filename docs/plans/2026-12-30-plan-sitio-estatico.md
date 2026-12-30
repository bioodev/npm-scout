# Plan: npm-scout como sitio estático (sin backend)

Fecha: 2026-12-30. Estado: ejecutado.

## Motivo

- Cada comparación era un `POST /api/compare` sin caché: una función de Netlify y 8 a 20 llamadas
  externas por visita. Costo variable y expuesto a bots, en un proyecto de portafolio.
- npms.io no actualiza datos desde enero de 2023 (zustand: 25.902 estrellas en npms; ~59.000 reales).
- Bundlephobia (403), PackagePhobia (429) y Snyk (HTML, hasta 28 s) fallan desde servidor.

## Decisión

Sitio 100 % estático. El navegador consulta solo fuentes con CORS (verificado el 2026-12-30):

| Dato | Fuente (CORS `*` o reflejado) |
|---|---|
| Búsqueda | `registry.npmjs.org/-/v1/search` + fuzzysort |
| Metadatos, README, tamaño publicado | `registry.npmjs.org/<pkg>` (`dist.unpackedSize`, `dist.fileCount`); respaldo `registry.npmmirror.com` |
| Descargas y tendencias | `api.npmjs.org/downloads/point/*` y `/range/last-year` |
| Tamaño min+gzip | `deno.bundlejs.com/?q=<pkg>@<ver>` (`size.rawCompressedSize`, `rawUncompressedSize`) |
| Estrellas, forks, issues, licencia | GitHub `api.github.com/repos/...` (cupo del visitante); respaldo `api.deps.dev/v3/projects/github.com%2F<owner>%2F<repo>` |
| Salud (reemplaza Snyk) | OpenSSF Scorecard `api.securityscorecards.dev/projects/github.com/<owner>/<repo>` (`score` 0-10) |
| Vulnerabilidades | OSV `POST api.osv.dev/v1/query` con `{package:{name,ecosystem:"npm"},version}` |
| Hits de CDN | `data.jsdelivr.com/v1/package/npm/<pkg>/stats/date/year` |
| JSR | `api.jsr.io/packages?query=` |

Se eliminan: npms.io, Bundlephobia, PackagePhobia, Snyk, npm-compare (paquetes relacionados),
Best of JS (su API v2 da 404 y la estática no se actualiza desde 2024-08), Hono, adaptadores SSR, libSQL/Drizzle, IA desactivada.

## Ahorro y límites sin servidor

1. **Caché en el navegador**: datos por paquete en `localStorage` con TTL de 24 h (tendencias 24 h).
   Una comparación repetida no hace llamadas. Cada visitante usa su propio cupo de GitHub.
2. **Instantánea semanal**: `scripts/build-snapshot.mjs` corre antes de `astro build` y genera
   `src/data/snapshot.json` con los ~36 paquetes de `categories.json` y `curated-comparisons.json`
   (sin GitHub: estrellas por deps.dev). La UI usa la instantánea como dato inicial; si falla la
   generación, el build sigue con instantánea vacía. Un workflow semanal dispara un build hook de
   Netlify (`NETLIFY_BUILD_HOOK`), activo cuando el sitio esté conectado a git.
3. Todas las llamadas con timeout de 6 s; un fallo deja la celda en N/A.

## Rutas

- `/compare/<a>+<b>` se sirve con una sola página estática (`/compare/index.html`) vía
  `public/_redirects` (`/compare/*  /compare/  200`), válido en Netlify y Cloudflare Pages. El
  cliente lee los paquetes de `location.pathname`. También acepta `/compare/?p=a+b`.
- `index`, `explore` y `explore/[category]` prerenderizadas (getStaticPaths desde el JSON).

## Pendientes fuera de alcance

- "Paquetes relacionados" no tiene reemplazo con CORS.
- Si en el futuro se quieren fuentes sin CORS: Worker de Cloudflare pequeño con caché, solo para esas.

## Adenda (ejecución)

- "En tendencia" se calcula en la instantánea: candidatos por palabra clave del registry, crecimiento de
  descargas 28 d vs 28 d anteriores y Δ de estrellas contra la instantánea publicada previamente.
- Las descargas semana/mes/año salen de una sola llamada `range/last-year` (evita 429).
- El README se pide al abrir el modal (jsDelivr, respaldo registry) porque el packument completo pesa MB.
