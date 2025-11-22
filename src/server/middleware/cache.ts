import type { MiddlewareHandler } from 'hono';

/**
 * Cache middleware for API routes
 * Sets Cache-Control headers based on environment variables
 */
export const cacheMiddleware = (): MiddlewareHandler => {
    const maxAge = parseInt(process.env.CACHE_MAX_AGE || '0', 10);
    const swr = parseInt(process.env.CACHE_SWR || '0', 10);

    return async (c, next) => {
        await next();

        // Only set cache headers if maxAge > 0
        if (maxAge > 0) {
            c.header('Cache-Control', `public, max-age=${maxAge}, stale-while-revalidate=${swr}`);
        }
    };
};
