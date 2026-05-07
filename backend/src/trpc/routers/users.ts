import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';

const updateProfileInput = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  companyName: z.string().min(1, 'Company name is required').optional(),
  email: z.string().email('Invalid email address').optional(),
  phone: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().optional(),
  location: z.string().optional(),
  gstNumber: z.string().optional(),
});

export const usersRouter = router({
  updateProfile: protectedProcedure
    .input(updateProfileInput)
    .mutation(async ({ ctx, input }) => {
      // Find the user to ensure they exist
      const [existingUser] = await db.select().from(users).where(eq(users.id, ctx.user.userId));

      if (!existingUser) {
        throw new Error('User not found');
      }

      // Update the user
      const [updatedUser] = await db.update(users)
        .set({
          firstName: input.firstName !== undefined ? input.firstName : existingUser.firstName,
          lastName: input.lastName !== undefined ? input.lastName : existingUser.lastName,
          companyName: input.companyName !== undefined ? input.companyName : existingUser.companyName,
          email: input.email !== undefined ? input.email : existingUser.email,
          phone: input.phone !== undefined ? input.phone : existingUser.phone,
          industry: input.industry !== undefined ? input.industry : existingUser.industry,
          website: input.website !== undefined ? input.website : existingUser.website,
          location: input.location !== undefined ? input.location : existingUser.location,
          gstNumber: input.gstNumber !== undefined
            ? (input.gstNumber ? input.gstNumber.toUpperCase() : null)
            : existingUser.gstNumber,
        })
        .where(eq(users.id, ctx.user.userId))
        .returning();

      if (!updatedUser) {
        throw new Error("Failed to update user");
      }

      return {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        companyName: updatedUser.companyName,
        phone: updatedUser.phone,
        industry: updatedUser.industry,
        website: updatedUser.website,
        location: updatedUser.location,
        gstNumber: updatedUser.gstNumber,
        role: updatedUser.role,
        onboardingCompleted: updatedUser.onboardingCompleted,
      };
    }),

  completeOnboarding: protectedProcedure
    .mutation(async ({ ctx }) => {
      const [updatedUser] = await db.update(users)
        .set({ onboardingCompleted: true })
        .where(eq(users.id, ctx.user.userId))
        .returning();

      if (!updatedUser) {
        throw new Error("Failed to complete onboarding");
      }

      return {
        success: true,
        onboardingCompleted: updatedUser.onboardingCompleted,
      };
    }),
});
