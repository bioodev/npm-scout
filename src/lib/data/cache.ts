/**
 * Caché en localStorage con TTL y versión de esquema en la clave.
 * Tolera localStorage ausente (SSR, modo privado) o lleno: nunca lanza.
 */
// v3: PackageData suma dependents y archived (v2 no los tiene).
// v2: la v1 guardaba fallos (N/A) por 24 h; se invalida.
export const CACHE_SCHEMA = 'v3';
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
/** Datos incompletos (alguna fuente falló, p. ej. 429 de npm) se guardan solo 10 min. */
export const PARTIAL_TTL_MS = 10 * 60 * 1000;
const PREFIX = `npm-scout:${CACHE_SCHEMA}:`;

interface Entry<T> {
    t: number;
    v: T;
}

function storage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        return null;
    }
}

export function cacheGet<T>(key: string, ttl = CACHE_TTL_MS): T | null {
    const s = storage();
    if (!s) return null;
    try {
        const raw = s.getItem(PREFIX + key);
        if (!raw) return null;
        const e = JSON.parse(raw) as Entry<T>;
        if (!e || typeof e.t !== 'number' || Date.now() - e.t > ttl) {
            s.removeItem(PREFIX + key);
            return null;
        }
        return e.v;
    } catch {
        return null;
    }
}

/** Elimina entradas vencidas o de otro esquema para liberar espacio. */
function prune(s: Storage) {
    for (let i = s.length - 1; i >= 0; i--) {
        const k = s.key(i);
        if (!k || !k.startsWith('npm-scout:')) continue;
        if (!k.startsWith(PREFIX)) {
            s.removeItem(k);
            continue;
        }
        try {
            const e = JSON.parse(s.getItem(k) || 'null');
            if (!e || Date.now() - e.t > CACHE_TTL_MS) s.removeItem(k);
        } catch {
            s.removeItem(k);
        }
    }
}

export function cacheSet<T>(key: string, value: T, ttl = CACHE_TTL_MS): void {
    const s = storage();
    if (!s) return;
    const payload = JSON.stringify({ t: Date.now() - (CACHE_TTL_MS - ttl), v: value } satisfies Entry<T>);
    try {
        s.setItem(PREFIX + key, payload);
    } catch {
        try {
            prune(s);
            s.setItem(PREFIX + key, payload);
        } catch {
            /* lleno o bloqueado: se sigue sin caché */
        }
    }
}

export function cacheDelete(key: string): void {
    try {
        storage()?.removeItem(PREFIX + key);
    } catch {
        /* nada */
    }
}
