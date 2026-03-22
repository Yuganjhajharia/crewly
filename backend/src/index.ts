import 'dotenv/config'; // Must be first — loads .env before other modules read process.env
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './trpc';
import { createContext } from './trpc/trpc';
import { db } from './db';
import { sql } from 'drizzle-orm';

// Keep Neon DB compute alive by pinging every 4 minutes
// Neon free-tier auto-suspends after 5 min of inactivity
const DB_KEEPALIVE_MS = 4 * 60 * 1000;
setInterval(async () => {
  try {
    await db.execute(sql`SELECT 1`);
    console.log('[db-keepalive] ping OK');
  } catch (err) {
    console.warn('[db-keepalive] ping failed:', err);
  }
}, DB_KEEPALIVE_MS);

// Also warm up the connection immediately on startup and ensure schema is up to date
(async () => {
  try {
    await db.execute(sql`SELECT 1`);
    console.log('[db-keepalive] initial connection warm-up OK');

    // Ensure missing columns/tables exist (safe to run repeatedly)
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS industry TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS website TEXT`);
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS location TEXT`);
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
    console.log('[db-schema] schema sync OK');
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
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();