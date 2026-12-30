/**
 * Instantánea semanal generada por scripts/build-snapshot.mjs (src/data/snapshot.json, ignorada por git).
 * import.meta.glob no falla si el archivo no existe (p. ej. `astro dev` sin haber corrido el script).
 */
import type { Snapshot } from './data/types';

const files = import.meta.glob<Snapshot>('../data/snapshot.json', { eager: true, import: 'default' });

export const snapshot: Snapshot = Object.values(files)[0] ?? { generatedAt: null, packages: {} };

export const hasSnapshot = !!snapshot.generatedAt;
