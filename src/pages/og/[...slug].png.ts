/** OG por página, generadas en el build: `/og/explore/<categoría>.png` y `/og/compare/<id>.png`. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { categoryList, curatedComparisons, packageStats } from '../../lib/curated';
import { categoryTree, compareTree, renderOg } from '../../lib/og';

export const getStaticPaths: GetStaticPaths = () => [
    ...categoryList.map((c) => ({ params: { slug: `explore/${c.id}` }, props: { kind: 'category', id: c.id } })),
    ...curatedComparisons.map((c) => ({ params: { slug: `compare/${c.id}` }, props: { kind: 'compare', id: c.id } }))
];

export const GET: APIRoute = async ({ props }) => {
    let tree;
    if (props.kind === 'category') {
        const cat = categoryList.find((c) => c.id === props.id)!;
        const comps = curatedComparisons.filter((c) => c.category === cat.id);
        tree = categoryTree({
            title: cat.name.es,
            description: cat.description.es,
            packages: [...new Set(comps.flatMap((c) => c.packages))],
            comparisons: comps.length
        });
    } else {
        const cmp = curatedComparisons.find((c) => c.id === props.id)!;
        tree = compareTree({ kicker: 'Comparación', title: cmp.title.es, packages: cmp.packages.map(packageStats) });
    }
    const png = await renderOg(tree);
    return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
