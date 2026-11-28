import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEnv } from '@ai-brands/shared/env';
import { closeDb, getDb } from './client.js';
import { loadRootEnv } from './load-env.js';

loadRootEnv();

const migrationsFolder = resolve(fileURLToPath(new URL('.', import.meta.url)), '../migrations');

const db = await getDb(getEnv().DATABASE_URL);
await migrate(db, { migrationsFolder });
await closeDb();
console.log('Migrations applied');
