import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { TRPCError } from '@trpc/server';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
}
const JWT_SECRET: string = process.env.JWT_SECRET;


// Signup input schema
const signupInput = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['vendor', 'client', 'both']),
});

// Login input schema
const loginInput = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

function generateToken(user: { id: number; email: string; role: string; firstName: string; lastName: string; companyName: string; onboardingCompleted?: boolean | null }) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role, onboardingCompleted: user.onboardingCompleted,
      firstName: user.firstName,
      lastName: user.lastName,
      companyName: user.companyName,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Set JWT as httpOnly cookie on the response
// Works in both local dev (http, secure=false) and production (https, secure=true)
function setAuthCookie(res: any, token: string) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.setCookie('crewly_session', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
  });
}

function clearAuthCookie(res: any) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.setCookie('crewly_session', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export const authRouter = router({
  signup: publicProcedure
    .input(signupInput)
    .mutation(async ({ input }) => {
      // Check if user already exists
      const existing = await db.select().from(users).where(eq(users.email, input.email));
      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: 'An account with this email already exists' });
      }

      // Hash password provided by user
      const hashedPassword = await bcrypt.hash(input.password, 12);

      // Create user
      const [user] = await db.insert(users).values({
        firstName: input.firstName,
        lastName: input.lastName,
        companyName: input.companyName,
        email: input.email,
        password: hashedPassword,
        role: input.role,
        isEmailVerified: true,
      }).returning();

      if (!user) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create user' });
      }

      return {
        success: true,
        message: 'Account created successfully.',
      };
    }),

  login: publicProcedure
    .input(loginInput)
    .mutation(async ({ ctx, input }) => {
      // Find user
      const [user] = await db.select().from(users).where(eq(users.email, input.email));
      if (!user) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
      }

      // Verify password
      const isValid = await bcrypt.compare(input.password, user.password);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
      }
      
      // Generate token and set httpOnly cookie
      const token = generateToken(user);
      setAuthCookie(ctx.res, token);

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          companyName: user.companyName,
          phone: user.phone,
          industry: user.industry,
          website: user.website,
          location: user.location,
          gstNumber: user.gstNumber,
          role: user.role, onboardingCompleted: user.onboardingCompleted,
        },
      };
    }),

  me: publicProcedure.query(async ({ ctx }) => {
    // Read token from cookie first, then Authorization header
    let token: string | undefined;

    const cookieHeader = ctx.req.headers.cookie;
    if (cookieHeader) {
      const match = cookieHeader.match(/crewly_session=([^;]+)/);
      if (match) token = match[1];
    }

    if (!token) {
      const authHeader = ctx.req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.slice(7);
      }
    }

    if (!token) return null;

    try {
      const decoded = jwt.verify(token, JWT_SECRET as string) as unknown as {
        userId: number;
        email: string;
        role: string;
        firstName: string;
        lastName: string;
        companyName: string;
      };

      const [user] = await db.select().from(users).where(eq(users.id, decoded.userId));
      if (!user) return null;

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
        phone: user.phone,
        industry: user.industry,
        website: user.website,
        location: user.location,
        gstNumber: user.gstNumber,
        role: user.role, onboardingCompleted: user.onboardingCompleted,
      };
    } catch {
      return null;
    }
  }),

  // Clear the httpOnly session cookie on logout
  logout: publicProcedure.mutation(async ({ ctx }) => {
    clearAuthCookie(ctx.res);
    return { success: true };
  }),
});
