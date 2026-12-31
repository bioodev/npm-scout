# Pendiente: comparaciones legibles por agentes (Markdown / JSON, skill y llms.txt)

Fecha: 2026-12-30. Estado: propuesto (sin implementar).

## Objetivo

Que un agente de IA (o un LLM con navegación) pueda leer una comparación de npm Scout sin
interpretar la interfaz: mismos datos de la tabla, en un formato estable y fácil de citar.

## Propuesta

1. **Exportar desde la interfaz**: en la página de comparación, acciones «Copiar como Markdown» y
   «Descargar JSON» (junto a Compartir). Se generan en el navegador con los datos ya cargados, así
   que no suman costo ni backend.
   - Markdown: tabla con una columna por paquete y una fila por métrica, más una línea de fuentes y
     fecha de obtención; pensado para pegar en un chat o en un issue.
   - JSON: esquema versionado (`schemaVersion`), un objeto por paquete con los mismos campos de
     `PackageData` (`src/lib/data/types.ts`), `fetchedAt` y la lista de fuentes por campo.
2. **Archivos estáticos para las comparaciones curadas y la instantánea**: generar en el build
   `/compare/<a>+<b>.md` y `.json` (o `/api-static/...`) para las 12 comparaciones curadas y
   `/snapshot.json` ya publicado. Un agente puede leerlos con un simple GET y sin ejecutar JavaScript.
   Para comparaciones arbitrarias, el sitio estático no puede generar el archivo en el servidor:
   documentar que el agente debe usar el JSON exportado o consultar las mismas fuentes públicas.
3. **`/llms.txt`** (y opcionalmente `/llms-full.txt`) en la raíz: qué es npm Scout, cómo se arma una
   URL de comparación, dónde están los `.md`/`.json` estáticos, el esquema del JSON, las fuentes de
   cada métrica y sus límites (cupo de GitHub, 429 de npm, N/A).
4. **Skill para agentes** (p. ej. `skills/npm-scout/SKILL.md` en el repo): cuándo usarla
   («comparar dependencias npm antes de elegir»), cómo obtener los datos (archivos estáticos de las
   curadas o las mismas APIs públicas con CORS que usa el sitio, reutilizando la lógica de
   `src/lib/data/`), cómo presentar la comparación y qué advertencias incluir. Evaluar empaquetar la
   capa de datos como CLI pequeña (`npx npm-scout compare a b --json`) para que la skill no dependa
   del navegador.

## Notas

- Mantener el modelo sin backend: todo se genera en el build o en el navegador.
- Reutilizar `src/lib/data/` para no duplicar la lógica de fuentes entre la web, la CLI y la skill.
- Validar el JSON con un esquema (JSON Schema) publicado junto a `llms.txt`.
