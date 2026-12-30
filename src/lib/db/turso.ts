import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

// Cliente libSQL. Acepta Turso (libsql://..., con token) o un archivo local (file:local.db, sin token).
// Nota: ninguna ruta usa todavía la base de datos; este módulo solo se carga si alguien lo importa.
const url = import.meta.env.TURSO_DATABASE_URL;
const authToken = import.meta.env.TURSO_AUTH_TOKEN || undefined;

if (!url) {
  throw new Error('TURSO_DATABASE_URL must be set (e.g. file:local.db or libsql://<db>.turso.io)');
}

export const tursoClient = createClient({
  url,
  authToken,
});

export const db = drizzle(tursoClient);
