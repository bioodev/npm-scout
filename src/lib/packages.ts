/** Utilidades de URL para las comparaciones (`/compare/a+b` o `/compare/?p=a+b`). */

const NAME_RE = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/i;
export const MAX_PACKAGES = 8;

export const compareUrl = (packages: string[]) => `/compare/${packages.join('+')}`;

/** Lee los paquetes de `location`: primero `?p=`, luego la ruta tras `/compare/`. */
export function packagesFromLocation(loc: Pick<Location, 'pathname' | 'search'>): string[] {
    const fromQuery = new URLSearchParams(loc.search).get('p');
    let raw = fromQuery ?? '';
    if (!raw) {
        const m = loc.pathname.match(/^\/compare\/(.+?)\/?$/);
        raw = m ? m[1] : '';
        try {
            raw = decodeURIComponent(raw);
        } catch {
            /* se deja tal cual */
        }
    }
    // En `?p=a+b` el "+" llega decodificado como espacio.
    const names = raw.split(/[+\s]+/).map((s) => s.trim()).filter((s) => NAME_RE.test(s));
    return [...new Set(names)].slice(0, MAX_PACKAGES);
}
