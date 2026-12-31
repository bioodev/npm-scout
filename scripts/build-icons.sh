#!/usr/bin/env bash
# Regenera los íconos rasterizados de public/ desde public/favicon.svg y scripts/icons/*.svg.
# Requiere rsvg-convert (librsvg) e ImageMagick (convert).
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
for s in 16 32 48; do rsvg-convert -w $s -h $s public/favicon.svg -o "$tmp/f$s.png"; done
convert "$tmp/f16.png" "$tmp/f32.png" "$tmp/f48.png" public/favicon.ico
rsvg-convert -w 180 -h 180 scripts/icons/apple-touch-icon.svg -o public/apple-touch-icon.png
rsvg-convert -w 192 -h 192 scripts/icons/icon-192.svg -o public/icon-192.png
rsvg-convert -w 512 -h 512 scripts/icons/icon-192.svg -o public/icon-512.png
rsvg-convert -w 512 -h 512 scripts/icons/icon-maskable.svg -o public/icon-maskable-512.png
