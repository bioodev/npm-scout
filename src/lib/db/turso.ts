import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

const url = import.meta.env.TURSO_DATABASE_URL;
const authToken = import.meta.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set');
}

export const tursoClient = createClient({
  url,
  authToken,
});

export const db = drizzle(tursoClient);
