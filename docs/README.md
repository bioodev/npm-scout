# Documentación de npm Scout

## Referencia

- [context.md](context.md): propósito, audiencia, alcance y glosario.
- [architecture.md](architecture.md): estado actual, componentes, fuentes de datos, dependencias e
  infraestructura.
- [features.md](features.md): detalle de cada función.
- [limitations.md](limitations.md): límites conocidos y estado de las pruebas.
- [design.md](design.md): interfaz, estilo visual, transiciones y capturas.
- [hero-dithering.md](hero-dithering.md): fondo animado con tramado del inicio y su ciclo de vida
  con `ClientRouter`.
- [arquitectura.trama](arquitectura.trama): fuente del diagrama `img/arquitectura.svg`
  (se genera con [Trama](https://github.com/bioodev/trama)).
- `img/`: diagrama, capturas, logo e imagen Open Graph de ejemplo.

## Planes

- [2026-12-30-plan-sitio-estatico.md](plans/2026-12-30-plan-sitio-estatico.md): migración a sitio
  estático sin backend (ejecutado).
- [2026-12-30-plan-fuentes-adicionales.md](plans/2026-12-30-plan-fuentes-adicionales.md): fuentes y
  herramientas candidatas (ecosyste.ms, GitHub Advisory, OSV-Scanner, Renovate…). Parcialmente
  ejecutado.
- [2026-12-30-plan-salida-para-agentes.md](plans/2026-12-30-plan-salida-para-agentes.md): exportar
  comparaciones en Markdown/JSON, `llms.txt` y skill para agentes. Pendiente.

## Análisis

- [2026-12-30-osv-scanner.md](analisis/2026-12-30-osv-scanner.md): resultado del escaneo de
  dependencias con OSV-Scanner.
- [2026-12-30-transiciones-de-pagina.md](analisis/2026-12-30-transiciones-de-pagina.md): opciones y
  decisión para las transiciones con `ClientRouter`.
