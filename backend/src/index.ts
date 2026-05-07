import 'dotenv/config'; // Must be first — loads .env before other modules read process.env

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'] as const;
const OPTIONAL_ENV = ['SMTP_USER', 'SMTP_PASS', 'UPLOADTHING_TOKEN'] as const;
for (const key of REQUIRED_ENV) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}
for (const key of OPTIONAL_ENV) {
  if (!process.env[key]) console.warn(`[startup] Optional env var not set: ${key}`);
}

import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './trpc';
import { createContext } from './trpc/trpc';
import { db } from './db';
import { sql } from 'drizzle-orm';
import { runHousekeeping } from './services/housekeeping';
import { startWeeklyCron } from './cron/weeklyTrends';

// Keep Neon DB compute alive by pinging every 4 minutes
// Neon free-tier auto-suspends after 5 min of inactivity
const DB_KEEPALIVE_MS = 4 * 60 * 1000;
setInterval(async () => {
  try {
    await db.execute(sql`SELECT 1`);
  } catch (err) {
    console.warn('[db-keepalive] ping failed:', err);
  }
}, DB_KEEPALIVE_MS);

// Run housekeeping every hour to auto-complete expired bookings
// Also runs once on startup (after a 30s delay to let DB warm up)
const HOUSEKEEPING_INTERVAL_MS = 60 * 60 * 1000; // 1 hour
setTimeout(() => {
  runHousekeeping(); // initial run
  setInterval(runHousekeeping, HOUSEKEEPING_INTERVAL_MS);
}, 30_000);

// Also warm up the connection immediately on startup and ensure schema is up to date
(async () => {
  try {
    await db.execute(sql`SELECT 1`);

    // Ensure missing columns/tables exist (safe to run repeatedly)
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS industry TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS website TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS location TEXT`);
    await db.execute(sql`ALTER TABLE contractors ADD COLUMN IF NOT EXISTS currency TEXT`);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN NOT NULL DEFAULT false,
        related_booking_id INTEGER REFERENCES bookings(id),
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
  } catch (err) {
    console.warn('[db-startup] initial setup failed:', err);
  }
})();

const fastify = Fastify({
  logger: true
});

fastify.register(cors, {
  origin: true,
  credentials: true,
});

fastify.register(cookie);

fastify.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    createContext,
    onError({ path, error }: any) {
      console.error(`Error in tRPC handler on path '${path}':`, error);
    },
  },
});

fastify.get('/', async (request, reply) => {
  return { hello: 'world', message: 'Crewly API is running' };
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001', 10);
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on http://0.0.0.0:${port}`);
    startWeeklyCron();
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

