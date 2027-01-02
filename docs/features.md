# Funciones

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
  calculado en el build semanal (ver [architecture.md](architecture.md#instantánea-semanal)).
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
