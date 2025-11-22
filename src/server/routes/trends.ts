import { Hono } from 'hono';
import { npmFetcher } from '../services/npm-fetcher';
import { cacheMiddleware } from '../middleware/cache';

export const trendsRoute = new Hono();

trendsRoute.post('/', cacheMiddleware(), async (c) => {
    const body = await c.req.json();
    const { packages } = body;

    if (!packages || !Array.isArray(packages) || packages.length === 0) {
        return c.json({ trends: [] });
    }

    const results = await Promise.all(packages.map(async (name: string) => {
        const [downloadTrends, cdnTrends] = await Promise.all([
            npmFetcher.fetchDownloadTrends(name),
            npmFetcher.fetchCdnTrends(name)
        ]);

        return {
            name,
            downloads: {
                trends: downloadTrends
            },
            jsDelivr: {
                trends: cdnTrends
            }
        };
    }));

    return c.json({
        trends: results
    });
});
