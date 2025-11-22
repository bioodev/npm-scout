/**
 * Cache configuration from environment variables
 * Converts seconds to milliseconds for TanStack Query
 */

// Client-side cache duration (TanStack Query staleTime)
const CACHE_STALE_TIME_SECONDS = parseInt(import.meta.env.PUBLIC_CACHE_STALE_TIME || '300', 10);
export const CACHE_STALE_TIME = CACHE_STALE_TIME_SECONDS * 1000; // Convert to milliseconds

// Default: 5 minutes (300 seconds = 300000ms)
