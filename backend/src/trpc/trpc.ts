import { initTRPC, TRPCError } from '@trpc/server';
import { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
}
const JWT_SECRET: string = process.env.JWT_SECRET;

// Context creation function
export function createContext({ req, res }: CreateFastifyContextOptions) {
  return { req, res };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

// Initialize tRPC
const t = initTRPC.context<Context>().create();

// Middleware to extract authenticated user from JWT
// Reads from httpOnly cookie first, then falls back to Authorization header
const isAuthed = t.middleware(({ ctx, next }) => {
  let token: string | undefined;

  // 1. Try httpOnly cookie (secure approach)
  const cookieHeader = ctx.req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader.match(/crewly_session=([^;]+)/);
    if (match) token = match[1];
  }

  // 2. Fallback to Authorization header (backward compat)
  if (!token) {
    const authHeader = ctx.req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      email: string;
      role: string;
      firstName: string;
      lastName: string;
      companyName: string;
      onboardingCompleted?: boolean;
    };
    return next({ ctx: { ...ctx, user: decoded } });
  } catch {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid token' });
  }
});

// Base router and procedure helpers
export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(isAuthed);