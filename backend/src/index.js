"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config"); // Must be first — loads .env before other modules read process.env
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const fastify_2 = require("@trpc/server/adapters/fastify");
const trpc_1 = require("./trpc");
const trpc_2 = require("./trpc/trpc");
const db_1 = require("./db");
const drizzle_orm_1 = require("drizzle-orm");
// Keep Neon DB compute alive by pinging every 4 minutes
// Neon free-tier auto-suspends after 5 min of inactivity
const DB_KEEPALIVE_MS = 4 * 60 * 1000;
setInterval(async () => {
    try {
        await db_1.db.execute((0, drizzle_orm_1.sql) `SELECT 1`);
        console.log('[db-keepalive] ping OK');
    }
    catch (err) {
        console.warn('[db-keepalive] ping failed:', err);
    }
}, DB_KEEPALIVE_MS);
// Also warm up the connection immediately on startup and ensure schema is up to date
(async () => {
    try {
        await db_1.db.execute((0, drizzle_orm_1.sql) `SELECT 1`);
        console.log('[db-keepalive] initial connection warm-up OK');
        // Ensure missing columns/tables exist (safe to run repeatedly)
        await db_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT`);
        await db_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE users ADD COLUMN IF NOT EXISTS industry TEXT`);
        await db_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE users ADD COLUMN IF NOT EXISTS website TEXT`);
        await db_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE users ADD COLUMN IF NOT EXISTS location TEXT`);
        await db_1.db.execute((0, drizzle_orm_1.sql) `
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
    }
    catch (err) {
        console.warn('[db-startup] initial setup failed:', err);
    }
})();
const fastify = (0, fastify_1.default)({
    logger: true
});
fastify.register(cors_1.default, {
    origin: true,
    credentials: true,
});
fastify.register(cookie_1.default);
fastify.register(fastify_2.fastifyTRPCPlugin, {
    prefix: '/trpc',
    trpcOptions: {
        router: trpc_1.appRouter,
        createContext: trpc_2.createContext,
        onError({ path, error }) {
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
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();
//# sourceMappingURL=index.js.map