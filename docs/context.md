# Contexto

## Propósito

Elegir una dependencia npm suele implicar abrir cinco pestañas: npm, GitHub, bundlephobia,
npmtrends, OSV. Herramientas que intentaron reunirlo (Openbase, por ejemplo) cerraron o quedaron
incompletas. npm Scout junta esos datos en una tabla para comparar varios paquetes a la vez y
decidir con información de popularidad, mantenimiento, tamaño y seguridad.

## Audiencia

Personas que desarrollan en JavaScript o TypeScript y equipos que revisan dependencias. La
interfaz está en inglés y español.

## Alcance

Hecho:

- Búsqueda de paquetes con sugerencias.
- Comparación de N paquetes en `/compare/a+b+c`, con insignias para el mejor de cada métrica.
- Tendencias de descargas y de hits en jsDelivr del último año.
- Seguridad: vulnerabilidades (OSV) y OpenSSF Scorecard; tamaño min+gzip (bundlejs).
- «En tendencia» por categoría, calculado cada semana (crecimiento de descargas y de estrellas).
- Sitio estático sin backend: el navegador consulta las fuentes públicas.
- README de cada paquete en un modal.
- Exploración por categorías curadas y comparaciones sugeridas.
- Tema claro y oscuro; inglés y español.

Previsto en el diseño original, no implementado:

- Análisis con IA (resumen, recomendación, seguridad, alternativas, plan de migración): retirado.
- Paquetes relacionados: sin fuente con CORS.
- Comparaciones guardadas con URL corta, historial y comparaciones públicas (el esquema de base
  de datos). No hay base de datos.
- Ordenar y filtrar columnas, elegir columnas visibles.
- Exportar a CSV, JSON, Markdown o imagen.
- Otros ecosistemas (PyPI, Maven).

Fuera de alcance: publicar paquetes, auditar un `package.json` completo, cuentas de usuario.

## Glosario

- **Comparación**: conjunto de paquetes mostrados en la misma tabla, definido por la URL.
- **Métrica**: cada fila de la tabla (descargas, estrellas, tamaño...).
- **Insignia**: etiqueta que marca al paquete que gana en una métrica (más estrellas, más reciente).
- **Instantánea**: datos precalculados cada semana, usados como dato inicial.
- **Hits de CDN**: peticiones a un paquete a través de jsDelivr.
- **Isla**: componente React hidratado dentro de una página Astro.
- **Espejo**: registry alternativo (npmmirror, cnpmjs) usado si el de npm falla.
