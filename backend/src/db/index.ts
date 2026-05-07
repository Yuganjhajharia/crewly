import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/crewly';

const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
});

// Without this handler, a dropped idle connection (e.g. Neon timing out a TCP
// connection from its side) emits an unhandled 'error' event and crashes Node.
pool.on('error', (err) => {
    console.warn('[pg-pool] idle client error (connection dropped by server):', err.message);
});

export const db = drizzle(pool, { schema });