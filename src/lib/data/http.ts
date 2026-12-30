/** Tiempo máximo por llamada externa. */
export const FETCH_TIMEOUT_MS = 6000;

/**
 * GET/POST con timeout. Devuelve null ante cualquier fallo (red, CORS, timeout,
 * HTTP no 2xx o JSON inválido); nunca lanza.
 */
export async function fetchJson<T = any>(url: string, init?: RequestInit, timeoutMs = FETCH_TIMEOUT_MS): Promise<T | null> {
    try {
        let res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
        if (res.status === 429) {
            // api.npmjs.org limita ráfagas: un solo reintento tras una pausa corta.
            await new Promise((r) => setTimeout(r, 1200));
            res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
        }
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

/** Igual que fetchJson pero devuelve texto. */
export async function fetchText(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<string | null> {
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
        if (!res.ok) return null;
        return await res.text();
    } catch {
        return null;
    }
}

/** `@scope/name` -> `@scope%2Fname` (formato que exigen los registries en la ruta). */
export const encodeRegistryName = (name: string) => name.replace('/', '%2F');

/** Extrae owner/repo de una URL de repositorio de GitHub. */
export function parseGitHubRepo(url?: string | null): { owner: string; repo: string } | null {
    if (!url) return null;
    const m = url.match(/github\.com[/:]([^/\s]+)\/([^/#\s?]+)/i);
    if (!m) return null;
    return { owner: m[1], repo: m[2].replace(/\.git$/, '') };
}

/** Agrega una serie diaria a puntos semanales y descarta la última semana (incompleta). */
export function toWeekly(daily: { date: string; count: number }[]): { date: string; count: number }[] {
    const weekly: { date: string; count: number }[] = [];
    let total = 0;
    let days = 0;
    let start = '';
    daily.forEach((d, i) => {
        if (days === 0) start = d.date;
        total += d.count;
        days++;
        if (days === 7 || i === daily.length - 1) {
            weekly.push({ date: start, count: total });
            total = 0;
            days = 0;
        }
    });
    weekly.pop();
    return weekly;
}
