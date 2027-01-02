<div align="center">

<h1>
  <img src="docs/img/logo-card.svg" alt="npm·scout" width="380">
</h1>

<p><b>Elige dependencias con datos, no con hype.</b></p>

<p>Web para comparar paquetes npm lado a lado,<br>para quien desarrolla en JavaScript o TypeScript.</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-blue" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white" alt="Astro 5">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5">
</p>

<p>
  <a href="https://npm-scout.netlify.app">Demo</a> ·
  <a href="#uso-rápido">Uso</a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="docs/README.md">Documentación</a>
</p>

<p><img src="docs/img/loop.gif" alt="Animación: de varias pestañas sueltas a una sola tabla que compara hono, fastify y express (recreación con datos del 31-12-2026)" width="560"></p>

</div>

## Destacados

<table>
<tr>
<td width="50%"><b>📊 Una sola tabla</b><br>Hasta 8 paquetes, con descargas, estrellas, tamaño y licencia.</td>
<td width="50%"><b>🛡️ Seguridad a la vista</b><br>Vulnerabilidades de OSV y puntuación OpenSSF Scorecard.</td>
</tr>
<tr>
<td width="50%"><b>📈 Tendencias</b><br>Descargas y hits de CDN del último año.</td>
<td width="50%"><b>🔗 Fácil de compartir</b><br>La comparación vive en la URL; también hay código QR.</td>
</tr>
<tr>
<td width="50%"><b>🪶 Sin servidor ni claves</b><br>Sitio estático: el navegador consulta fuentes públicas.</td>
<td width="50%"><b>🌐 Dos idiomas</b><br>Interfaz en español e inglés, con tema claro y oscuro.</td>
</tr>
</table>

## Uso rápido

Abre la [demo](https://npm-scout.netlify.app), busca un paquete y agrega los demás. La URL guarda la
comparación: [`/compare/hono+fastify+express`](https://npm-scout.netlify.app/compare/hono+fastify+express).

<p align="center">
  <img src="docs/img/portada.png" alt="Portada con el buscador escribiendo «zustand» y sugerencias de paquetes" width="880">
</p>

<p align="center">
  <img src="docs/img/comparacion.png" alt="Comparación de hono, fastify y express en tema claro" width="880">
</p>

## Instalación

Requiere Node.js 22 y acceso a internet. No hace falta ninguna clave ni variable de entorno.

```bash
npm install
npm run dev       # http://localhost:4321, todo se pide en vivo
npm run build     # instantánea de datos y sitio estático en dist/
```

<details>
<summary><b>Instantánea de datos y despliegue en Netlify</b></summary>

```bash
npm run snapshot                    # genera src/data/snapshot.json (unos 6 minutos)
SNAPSHOT_FORCE=1 npm run snapshot   # la regenera (unos 8 minutos)
```

`npm run build` reutiliza la instantánea publicada si tiene menos de 6 días y no falla si no se puede
generar. La configuración de Netlify está en `netlify.toml`; las reconstrucciones semanales, en
[docs/architecture.md](docs/architecture.md#infraestructura).

</details>

## Arquitectura

<p align="center">
  <img src="docs/img/arquitectura.svg" alt="Diagrama de arquitectura de npm Scout" width="880">
</p>

El navegador consulta las fuentes públicas y guarda cada paquete 24 h; una instantánea semanal sirve
de dato inicial. Detalle en [docs/architecture.md](docs/architecture.md); el diagrama sale de
[docs/arquitectura.trama](docs/arquitectura.trama) con [Trama](https://github.com/bioodev/trama).

## Límites

- GitHub permite 60 consultas por hora a cada visitante; al agotarse se usan fuentes de respaldo.
- Las fuentes son de terceros y sin garantía: si una falla, su celda muestra N/A.
- El tamaño min+gzip puede quedar en N/A si bundlejs tarda más de 6 s.
- Todavía no hay salida pensada para agentes de IA.

El resto está en [docs/limitations.md](docs/limitations.md).

## Documentación

- [Funciones](docs/features.md)
- [Índice de la documentación](docs/README.md)

## Autoría y licencia

Enrique Fernández Mora ([@bioodev](https://github.com/bioodev)). Construido con agentes de IA.

MIT, ver [LICENSE](LICENSE). Los datos mostrados pertenecen a sus fuentes (npm, GitHub, jsDelivr,
deps.dev, ecosyste.ms, OpenSSF, OSV, bundlejs, JSR).
