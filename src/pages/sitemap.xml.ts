/** Sitemap generado en el build: portada, explore, categorías y comparaciones curadas. */
import type { APIRoute } from 'astro';
import { SITE, categoryList, curatedComparisons, curatedPath } from '../lib/curated';

export const GET: APIRoute = () => {
    const paths = ['/', '/explore/', ...categoryList.map((c) => `/explore/${c.id}/`), ...curatedComparisons.map(curatedPath)];
    const urls = paths.map((p) => `  <url><loc>${new URL(p, SITE).href.replace(/&/g, '&amp;')}</loc></url>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
