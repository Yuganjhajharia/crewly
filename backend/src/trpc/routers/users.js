"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const updateProfileInput = zod_1.z.object({
    firstName: zod_1.z.string().min(1, 'First name is required').optional(),
    lastName: zod_1.z.string().min(1, 'Last name is required').optional(),
    companyName: zod_1.z.string().min(1, 'Company name is required').optional(),
    email: zod_1.z.string().email('Invalid email address').optional(),
    phone: zod_1.z.string().optional(),
    industry: zod_1.z.string().optional(),
    website: zod_1.z.string().optional(),
    location: zod_1.z.string().optional(),
});
exports.usersRouter = (0, trpc_1.router)({
    updateProfile: trpc_1.protectedProcedure
        .input(updateProfileInput)
        .mutation(async ({ ctx, input }) => {
        // Find the user to ensure they exist
        const [existingUser] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, ctx.user.userId));
        if (!existingUser) {
            throw new Error('User not found');
        }
        // Update the user
        const [updatedUser] = await db_1.db.update(schema_1.users)
            .set({
            firstName: input.firstName !== undefined ? input.firstName : existingUser.firstName,
            lastName: input.lastName !== undefined ? input.lastName : existingUser.lastName,
            companyName: input.companyName !== undefined ? input.companyName : existingUser.companyName,
            email: input.email !== undefined ? input.email : existingUser.email,
            phone: input.phone !== undefined ? input.phone : existingUser.phone,
            industry: input.industry !== undefined ? input.industry : existingUser.industry,
            website: input.website !== undefined ? input.website : existingUser.website,
            location: input.location !== undefined ? input.location : existingUser.location,
        })
            .where((0, drizzle_orm_1.eq)(schema_1.users.id, ctx.user.userId))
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
            role: updatedUser.role,
            onboardingCompleted: updatedUser.onboardingCompleted,
        };
    }),
    completeOnboarding: trpc_1.protectedProcedure
        .mutation(async ({ ctx }) => {
        const [updatedUser] = await db_1.db.update(schema_1.users)
            .set({ onboardingCompleted: true })
            .where((0, drizzle_orm_1.eq)(schema_1.users.id, ctx.user.userId))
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
//# sourceMappingURL=users.js.map