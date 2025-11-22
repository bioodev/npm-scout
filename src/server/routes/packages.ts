import { Hono } from 'hono';
import { npmFetcher } from '../services/npm-fetcher';

export const packagesRoute = new Hono();

packagesRoute.get('/search', async (c) => {
    const query = c.req.query('q');
    if (!query) return c.json({ packages: [] });

    const results = await npmFetcher.search(query);

    // Enrich with downloads for top results if needed, but for speed we might skip or do parallel
    // For now, let's return what we have
    return c.json({ packages: results });
});
