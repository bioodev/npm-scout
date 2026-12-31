/**
 * Render de imágenes Open Graph (1200x630) con satori + resvg.
 * Módulo puro: recibe datos ya resueltos, no lee la instantánea ni usa APIs de Vite, para que lo
 * usen tanto el endpoint `src/pages/og/[...slug].png.ts` como `scripts/build-og.mjs`.
 * Fuentes: TTF en `scripts/fonts/` (satori no lee WOFF2); licencias OFL en esa carpeta.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const C = {
    paper: '#F4F1EA',
    sunken: '#EBE6DA',
    surface: '#FFFFFF',
    ink: '#1D2A26',
    muted: '#55625D',
    line: '#DDD6C8',
    moss: '#2F5D50',
    amber: '#E8A33D',
    amberText: '#8A5A00'
};

const fontDir = join(process.cwd(), 'scripts', 'fonts');
let fontsCache: { name: string; data: Buffer; weight: 400 | 500 | 700; style: 'normal' }[] | null = null;
const fonts = () =>
    (fontsCache ??= [
        { name: 'Inter', data: readFileSync(join(fontDir, 'Inter-400.ttf')), weight: 400, style: 'normal' },
        { name: 'Inter', data: readFileSync(join(fontDir, 'Inter-700.ttf')), weight: 700, style: 'normal' },
        { name: 'JetBrains Mono', data: readFileSync(join(fontDir, 'JetBrainsMono-Medium.ttf')), weight: 500, style: 'normal' },
        { name: 'JetBrains Mono', data: readFileSync(join(fontDir, 'JetBrainsMono-Bold.ttf')), weight: 700, style: 'normal' }
    ]);

type Style = Record<string, string | number>;
type Node = { type: string; props: { style?: Style; children?: unknown; [k: string]: unknown } };
const h = (type: string, style: Style, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
    type,
    props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children, ...extra }
});
const text = (style: Style, s: string) => h('div', style, s);

const logoUri = (ring: string, needle: string) =>
    'data:image/svg+xml;base64,' +
    Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="27" stroke="${ring}" stroke-width="7"/><path d="M25 20.5 40.5 32 25 43.5" stroke="${needle}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    ).toString('base64');

const brand = () =>
    h('div', { alignItems: 'center' }, [
        h('img', { width: 64, height: 64 }, undefined, { src: logoUri(C.moss, C.amber), width: 64, height: 64 }),
        h('div', { marginLeft: 16, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 40, color: C.ink, letterSpacing: -1 }, [
            text({}, 'npm'),
            text({ color: C.amber }, '·'),
            text({}, 'scout')
        ])
    ]);

const dotsUri =
    'data:image/svg+xml;base64,' +
    Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}"><defs><pattern id="d" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#2F5D50" fill-opacity="0.2"/></pattern></defs><rect width="100%" height="100%" fill="url(#d)"/></svg>`
    ).toString('base64');

/** Fondo papel con trama de puntos sutil. */
const frame = (children: unknown[]): Node =>
    h(
        'div',
        {
            width: OG_WIDTH,
            height: OG_HEIGHT,
            flexDirection: 'column',
            backgroundColor: C.paper,
            padding: '52px 64px',
            fontFamily: 'Inter',
            color: C.ink,
            position: 'relative'
        },
        [
            // Trama de puntos sutil (patrón SVG; satori no repite gradientes).
            h('img', { position: 'absolute', left: 0, top: 0, width: OG_WIDTH, height: OG_HEIGHT }, undefined, {
                src: dotsUri,
                width: OG_WIDTH,
                height: OG_HEIGHT
            }),
            // Franja inferior musgo/ámbar como firma.
            h('div', { position: 'absolute', left: 0, bottom: 0, width: OG_WIDTH, height: 14 }, [
                h('div', { flex: 1, backgroundColor: C.moss }),
                h('div', { width: 240, backgroundColor: C.amber })
            ]),
            ...children
        ]
    );

const svgEl = (w: number, hgt: number, children: unknown[]): Node => ({
    type: 'svg',
    props: { width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}`, xmlns: 'http://www.w3.org/2000/svg', children }
});
const sv = (type: string, props: Record<string, unknown>): Node => ({ type, props: props as Node['props'] });

/** Sparkline abstracta (puntos 0..1) como polilínea con área tenue. */
const sparkline = (pts: number[], w: number, hgt: number, color: string): Node => {
    const step = w / (pts.length - 1);
    const xy = pts.map((v, i) => [Math.round(i * step), Math.round(hgt - 6 - v * (hgt - 12))]);
    const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
    return svgEl(w, hgt, [
        sv('path', { d: `${line} L${w} ${hgt} L0 ${hgt} Z`, fill: color, fillOpacity: 0.12 }),
        sv('path', { d: line, stroke: color, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' })
    ]);
};

const SERIES = [
    { color: C.moss, pts: [0.25, 0.3, 0.28, 0.42, 0.5, 0.58, 0.72, 0.9] },
    { color: C.amber, pts: [0.45, 0.5, 0.62, 0.55, 0.6, 0.5, 0.46, 0.4] },
    { color: '#4A6B8A', pts: [0.15, 0.2, 0.25, 0.22, 0.3, 0.33, 0.35, 0.4] }
];

const card = (children: unknown[], style: Style = {}) =>
    h(
        'div',
        {
            flexDirection: 'column',
            backgroundColor: C.surface,
            border: `2px solid ${C.line}`,
            borderRadius: 28,
            padding: 28,
            ...style
        },
        children
    );

/** Imagen genérica: marca, eslogan y panel abstracto de comparación. */
export function defaultTree(): Node {
    return frame([
        brand(),
        h('div', { flex: 1, alignItems: 'center', justifyContent: 'space-between' }, [
            h('div', { flexDirection: 'column', width: 640 }, [
                text({ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }, 'Elige dependencias con datos, no con hype.'),
                text({ marginTop: 28, fontSize: 30, color: C.muted, lineHeight: 1.3 }, 'Pick dependencies on data, not hype.')
            ]),
            card(
                [
                    sparkline(SERIES[0].pts, 360, 120, C.moss),
                    h('div', { height: 22 }),
                    sparkline(SERIES[1].pts, 360, 120, C.amber),
                    h('div', { height: 26, borderTop: `2px solid ${C.line}`, marginTop: 20 }),
                    bars([
                        { label: 'A', value: 0.92, color: C.moss },
                        { label: 'B', value: 0.6, color: C.amber }
                    ], 360)
                ],
                { width: 416 }
            )
        ])
    ]);
}

const bars = (rows: { label: string; value: number; color: string }[], w: number) =>
    h(
        'div',
        { flexDirection: 'column' },
        rows.map((r, i) =>
            h('div', { alignItems: 'center', marginTop: i ? 12 : 0 }, [
                text({ width: 28, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 22, color: C.muted }, r.label),
                h('div', { width: Math.round((w - 28) * r.value), height: 22, borderRadius: 11, backgroundColor: r.color })
            ])
        )
    );

export interface OgPackage {
    name: string;
    weekly?: number | null;
    stars?: number | null;
}

export const compact = (n: number): string =>
    n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}k` : String(n);

/** Imagen de comparación: título, un bloque por paquete (descargas/estrellas) y barras relativas. */
export function compareTree(o: { kicker: string; title: string; packages: OgPackage[] }): Node {
    const pk = o.packages.slice(0, 4);
    const max = Math.max(1, ...pk.map((p) => p.weekly ?? 0));
    const hasData = pk.some((p) => p.weekly != null);
    const colors = [C.moss, C.amber, '#4A6B8A', '#B5553A'];
    return frame([
        h('div', { alignItems: 'center', justifyContent: 'space-between' }, [
            brand(),
            text({ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 24, color: C.amberText, letterSpacing: 2 }, o.kicker.toUpperCase())
        ]),
        h('div', { flex: 1, flexDirection: 'column', justifyContent: 'center' }, [
            text({ fontSize: o.title.length > 38 ? 52 : 62, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5 }, o.title),
            card(
                pk.map((p, i) =>
                    h('div', { alignItems: 'center', marginTop: i ? 16 : 0 }, [
                        h('div', { width: 16, height: 16, borderRadius: 8, backgroundColor: colors[i], marginRight: 14 }),
                        text(
                            { width: 290, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 28, overflow: 'hidden', whiteSpace: 'nowrap' },
                            p.name
                        ),
                        hasData
                            ? h('div', { flex: 1, alignItems: 'center' }, [
                                  h('div', {
                                      width: Math.max(10, Math.round(((p.weekly ?? 0) / max) * 360)),
                                      height: 22,
                                      borderRadius: 11,
                                      backgroundColor: colors[i]
                                  }),
                                  text({ marginLeft: 16, fontSize: 24, fontWeight: 700 }, p.weekly != null ? `${compact(p.weekly)}/sem` : '—'),
                                  text({ marginLeft: 'auto', fontSize: 22, color: C.muted }, p.stars ? `${compact(p.stars)} stars` : '')
                              ])
                            : h('div', { flex: 1, alignItems: 'center' }, [
                                  sparkline(SERIES[i % 3].pts, 220, 44, colors[i])
                              ])
                    ])
                ),
                { marginTop: 36, padding: '26px 32px' }
            )
        ]),
        text({ fontSize: 22, color: C.muted, marginBottom: 10 }, 'Elige dependencias con datos, no con hype.  ·  npm-scout.netlify.app')
    ]);
}

/** Imagen de categoría. */
export function categoryTree(o: { title: string; description: string; packages: string[]; comparisons: number }): Node {
    const colors = [C.moss, C.amber, '#4A6B8A'];
    return frame([
        h('div', { alignItems: 'center', justifyContent: 'space-between' }, [
            brand(),
            text({ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 24, color: C.amberText, letterSpacing: 2 }, 'CATEGORÍA')
        ]),
        h('div', { flex: 1, alignItems: 'center', justifyContent: 'space-between' }, [
            h('div', { flexDirection: 'column', width: 660 }, [
                text({ fontSize: 66, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }, o.title),
                text({ marginTop: 24, fontSize: 28, color: C.muted, lineHeight: 1.35 }, o.description),
                h('div', { flexWrap: 'wrap', marginTop: 30 },
                    o.packages.slice(0, 6).map((p) =>
                        text(
                            {
                                fontFamily: 'JetBrains Mono',
                                fontWeight: 500,
                                fontSize: 22,
                                padding: '6px 16px',
                                borderRadius: 999,
                                backgroundColor: C.sunken,
                                marginRight: 10,
                                marginBottom: 10
                            },
                            p
                        )
                    )
                )
            ]),
            card(
                [
                    sparkline(SERIES[0].pts, 300, 100, colors[0]),
                    h('div', { height: 16 }),
                    sparkline(SERIES[1].pts, 300, 100, colors[1]),
                    h('div', { height: 16 }),
                    sparkline(SERIES[2].pts, 300, 100, colors[2]),
                    text({ marginTop: 18, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 22, color: C.muted }, `${o.comparisons} comparaciones`)
                ],
                { width: 356 }
            )
        ])
    ]);
}

/** Árbol satori → PNG (Buffer). */
export async function renderOg(tree: Node): Promise<Buffer> {
    const svg = await satori(tree as never, { width: OG_WIDTH, height: OG_HEIGHT, fonts: fonts() });
    return new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng() as Buffer;
}
