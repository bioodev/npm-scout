# Arquitectura

## Estado actual

Aplicación Astro 5 en modo SSR con una API Hono montada dentro. No usa base de datos ni guarda
estado en el servidor: cada búsqueda o comparación consulta servicios públicos en el momento.
Sin pruebas automatizadas.

## Componentes

| Componente | Ubicación | Función |
|---|---|---|
| Páginas Astro | `src/pages/` | `index` y `explore` se prerenderizan; `compare/[...libs]` y `explore/[category]` se renderizan por petición. |
| Puente API | `src/pages/api/[...route].ts` | Pasa GET/POST/PUT/DELETE/PATCH de `/api/*` a `app.fetch()` de Hono. |
| App Hono | `src/server/index.ts` | `basePath('/api')`, CORS y registro de rutas. |
| Rutas | `src/server/routes/` | Ver tabla de endpoints. |
| `NpmDataFetcher` | `src/server/services/npm-fetcher.ts` | Todas las llamadas externas, respaldos y reintentos. |
| Best of JS | `src/server/services/bestofjs-fetcher.ts` | Proyectos en tendencia y etiquetas, con caché en memoria. |
| Caché HTTP | `src/server/middleware/cache.ts` | `Cache-Control` según `CACHE_MAX_AGE` y `CACHE_SWR`. |
| Islas React | `src/components/react/` | Tabla, búsqueda, gráficos, modal de README, idioma y tema. |
| Estado cliente | `src/lib/react-query.ts`, `src/stores/` | TanStack Query (caché de 5 min) y Nanostores para el idioma. |
| Fondo animado | `src/components/ThreeShader.astro`, `src/scripts/`, `src/shaders/` | Ver [hero-dithering.md](hero-dithering.md). |
| Base de datos | `src/lib/db/` | Cliente libSQL + esquema Drizzle. Ningún módulo lo importa todavía. |

## Endpoints

| Método y ruta | Qué devuelve | Usado por la UI |
|---|---|---|
| `GET /api/packages/search?q=` | Hasta 10 paquetes con descargas | Sí |
| `POST /api/compare` `{packages, language}` | Datos combinados por paquete | Sí |
| `POST /api/trends` `{packages}` | Descargas semanales y hits de CDN del último año | Sí |
| `GET /api/categories`, `/:id`, `/:cat/:sub/packages` | Datos de `categories.json` | No (las páginas leen el JSON) |
| `GET /api/categories/comparisons/curated` | Comparaciones curadas | No |
| `GET /api/categories/comparisons/trending`, `/bestofjs/tags[/:tag]` | Best of JS | No |
| `POST /api/retry/github/:package` | Reintenta las estadísticas de GitHub | Solo `RetryButton`, sin uso |
| `GET /api/ai/status` | `{enabled: false}` | Sí, para ocultar el panel |
| `POST /api/ai/analyze` | 501: IA desactivada | No |

## Fuentes de datos

`POST /api/compare` hace, por paquete y en paralelo:

- **npms.io** (`/v2/package/mget`): metadatos base y datos de GitHub agregados.
- **npm registry**: última versión, fechas, README, keywords. Respaldo: npmmirror y cnpmjs.
- **API de descargas de npm**: semana, mes y año.
- **Bundlephobia** y **PackagePhobia**: tamaño minificado, gzip, publicación e instalación.
- **jsDelivr** vía el índice público `npm-search` de Algolia: hits de CDN y tipos de módulo.
- **JSR**: si existe el paquete equivalente, y su puntuación.
- **Snyk**: puntuación de salud, extraída de la página pública del paquete.
- **npm-compare.com**: paquetes relacionados y su descripción, según idioma.

La búsqueda usa npms.io y completa con la búsqueda del registry ordenada con fuzzysort. Las
tendencias usan la API `range/last-year` de npm (agrupada por semana) y `data.jsdelivr.com`.
GitHub se consulta sin token salvo que exista `GITHUB_TOKEN` (60 req/h sin token).

Cada llamada externa tiene un límite de 6 s (`EXTERNAL_FETCH_TIMEOUT_MS`, en `fetch-with-timeout.ts`) y GitHub se intenta una sola vez al cargar. Las que fallan devuelven `null` y la celda muestra N/A.

## Seguridad

- No hay secretos en el cliente. `PUBLIC_CACHE_STALE_TIME` es la única variable pública.
- La clave de Algolia en `npm-fetcher.ts` es la pública de solo búsqueda que usa jsDelivr; está
  documentada en `.gitleaksignore`.
- No hay proveedor de IA, por lo que no existe clave de IA.

## Dependencias principales

Astro 5, `@astrojs/react`, `@astrojs/node`, `@astrojs/netlify`, Hono 4, React 19, TanStack
Query 5, Nanostores, Tailwind CSS 4, lightweight-charts, Three.js, react-markdown, fuzzysort,
Drizzle ORM y `@libsql/client`.

## Infraestructura

- **Local / Node**: `npm run build && npm start` (adaptador Node standalone).
- **Netlify**: `netlify.toml` ejecuta `npm run build`; con `NETLIFY=true` el adaptador es
  `@astrojs/netlify` y genera una función SSR en `.netlify/` más estáticos en `dist/`. Ninguna
  variable es obligatoria; `GITHUB_TOKEN` es recomendable.
- **Base de datos**: Turso o un archivo libSQL local (`file:local.db`), solo para `db:push` hasta
  que alguna ruta la use.
