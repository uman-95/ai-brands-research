import { lookup } from 'node:dns/promises';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { schema } from './schema.js';

export type Database = PostgresJsDatabase<typeof schema>;

let client: ReturnType<typeof postgres> | undefined;
let db: Database | undefined;

async function resolveHost(hostname: string): Promise<string> {
  try {
    return (await lookup(hostname, { family: 4 })).address;
  } catch {
    return (await lookup(hostname)).address;
  }
}

export async function getDb(databaseUrl: string): Promise<Database> {
  if (!db) {
    const parsed = new URL(databaseUrl);
    const address = await resolveHost(parsed.hostname);
    client = postgres({
      host: address,
      port: Number(parsed.port || 5432),
      database: parsed.pathname.replace(/^\//, '') || 'postgres',
      username: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ssl: 'require',
      max: 5,
      prepare: false,
    });
    db = drizzle(client, { schema });
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.end();
    client = undefined;
    db = undefined;
  }
}
