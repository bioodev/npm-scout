// Genera public/og.png (imagen Open Graph genérica). Uso: node scripts/build-og.mjs
// Las OG por página (explore/comparaciones curadas) las genera `src/pages/og/[...slug].png.ts` en el build.
import { writeFile } from 'node:fs/promises';
import { defaultTree, renderOg } from '../src/lib/og.ts';

const png = await renderOg(defaultTree());
await writeFile(new URL('../public/og.png', import.meta.url), png);
console.log(`public/og.png ${(png.length / 1024).toFixed(1)} KB`);
