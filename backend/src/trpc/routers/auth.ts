import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { TRPCError } from '@trpc/server';
import { sendOTPEmail, generateOTP } from '../../services/email';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
}
const JWT_SECRET: string = process.env.JWT_SECRET;

// In-memory rate limiter for OTP requests (email → array of timestamps)
const otpRateLimitMap = new Map<string, number[]>();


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
        isEmailVerified: false, // will verify via first OTP
      }).returning();

      if (!user) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create user' });
      }

      return {
        success: true,
        message: 'Account created. Please check your email for a verification code.',
      };
    }),

  requestOtp: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      // Rate limit: max 3 OTP requests per email per 15 minutes
      const now = Date.now();
      const windowMs = 15 * 60 * 1000; // 15 minutes
      const maxAttempts = 3;

      const attempts = otpRateLimitMap.get(input.email) || [];
      // Clean old entries outside the window
      const recentAttempts = attempts.filter((t: number) => now - t < windowMs);

      if (recentAttempts.length >= maxAttempts) {
        throw new TRPCError({ 
          code: 'TOO_MANY_REQUESTS', 
          message: 'Too many verification code requests. Please wait 15 minutes before trying again.' 
        });
      }

      recentAttempts.push(now);
      otpRateLimitMap.set(input.email, recentAttempts);

      const [user] = await db.select().from(users).where(eq(users.email, input.email));
      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'No account found with this email' });
      }

      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await db.update(users)
        .set({ 
          otpCode: otp, 
          otpExpiresAt: expiresAt 
        })
        .where(eq(users.id, user.id));

      await sendOTPEmail(input.email, otp);

      return { success: true };
    }),

  verifyOtp: publicProcedure
    .input(z.object({ email: z.string().email(), otp: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [user] = await db.select().from(users).where(eq(users.email, input.email));
      if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
      
      if (!user.otpCode || user.otpCode !== input.otp) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid verification code' });
      }

      if (user.otpExpiresAt && new Date() > user.otpExpiresAt) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Verification code has expired' });
      }

      // Clear the code so it can't be used again
      await db.update(users)
        .set({ isEmailVerified: true, otpCode: null, otpExpiresAt: null })
        .where(eq(users.id, user.id));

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
          role: user.role,
          onboardingCompleted: user.onboardingCompleted,
        },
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
      
      // Enforce email verification (OTP stage)
      if (user.isEmailVerified === false) {
        throw new TRPCError({ 
          code: 'UNAUTHORIZED', 
          message: 'EMAIL_UNVERIFIED'
        });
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
