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
    .mutation(async ({ input }) => {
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

      return {
        token: generateToken(user),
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
          role: user.role,
          onboardingCompleted: user.onboardingCompleted,
        },
      };
    }),

  login: publicProcedure
    .input(loginInput)
    .mutation(async ({ input }) => {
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

      // Generate token
      const token = generateToken(user);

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
          role: user.role, onboardingCompleted: user.onboardingCompleted,
        },
      };
    }),

  me: publicProcedure.query(async ({ ctx }) => {
    const authHeader = ctx.req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    try {
      const token = authHeader.split(' ')[1] as string;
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
        role: user.role, onboardingCompleted: user.onboardingCompleted,
      };
    } catch {
      return null;
    }
  }),
});
