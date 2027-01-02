# Límites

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
  (ver [`docs/analisis/2026-12-30-osv-scanner.md`](analisis/2026-12-30-osv-scanner.md)). CI: `.github/workflows/osv-scanner.yml`;
  local: `npm run audit:osv` (requiere el binario `osv-scanner`).
- Aún no hay salida pensada para agentes de IA. Plan pendiente: exportar la comparación en Markdown y
  JSON, publicar `llms.txt` y una skill ([plan](plans/2026-12-30-plan-salida-para-agentes.md)).

## Pruebas

No hay pruebas automatizadas. Verificado a mano: `npm run build`, `npx tsc --noEmit` y recorrido en
navegador (búsqueda, `zustand+jotai`, `@tanstack/react-query+swr`, paquete inexistente, gráfica de
tendencias, consola sin errores).
