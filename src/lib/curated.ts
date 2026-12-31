/** Comparaciones curadas y datos de la instantánea para metas y OG por página (solo build). */
import curated from '../data/curated-comparisons.json';
import categories from '../data/categories.json';
import { snapshot } from './snapshot';

export const SITE = 'https://npm-scout.netlify.app';

export type CuratedComparison = (typeof curated.comparisons)[number];

export const curatedComparisons: CuratedComparison[] = curated.comparisons;
export const categoryList = categories.categories;

/** Ruta del prerender de una comparación curada: `/compare/a+b+c/`. */
export const curatedPath = (c: CuratedComparison) => `/compare/${c.packages.join('+')}/`;

export const packageStats = (name: string) => {
    const p = snapshot.packages?.[name];
    return { name, weekly: p?.downloads?.weekly ?? null, stars: p?.stars ?? null };
};
