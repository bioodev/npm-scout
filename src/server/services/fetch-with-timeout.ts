// Toda llamada externa lleva un límite de tiempo. Sin él, una fuente lenta (Snyk llegó a tardar
// 28 s) mantiene viva la función SSR hasta el tope de Netlify (26 s) y la comparación completa
// falla en vez de mostrar N/A solo en esa celda.
export const EXTERNAL_FETCH_TIMEOUT_MS = Number(process.env.EXTERNAL_FETCH_TIMEOUT_MS) || 6000;

export function fetchWithTimeout(
    input: string | URL | Request,
    init: RequestInit = {},
    timeoutMs = EXTERNAL_FETCH_TIMEOUT_MS,
): Promise<Response> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
    return fetch(input, { ...init, signal });
}
