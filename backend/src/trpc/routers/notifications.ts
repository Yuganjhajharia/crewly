import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { notifications } from '../../db/schema';
import { eq, and, desc } from 'drizzle-orm';

export const notificationsRouter = router({
    getMine: protectedProcedure.query(async ({ ctx }) => {
        return await db
            .select()
            .from(notifications)
            .where(eq(notifications.userId, ctx.user.userId))
            .orderBy(desc(notifications.createdAt));
    }),

    markRead: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ ctx, input }) => {
            // Ensure the user owns this notification
            const [notification] = await db
                .update(notifications)
                .set({ isRead: true })
                .where(
                    and(
                        eq(notifications.id, input.id),
                        eq(notifications.userId, ctx.user.userId)
                    )
                )
                .returning();

            return notification;
        }),

    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
        await db
            .update(notifications)
            .set({ isRead: true })
            .where(
                and(
                    eq(notifications.userId, ctx.user.userId),
                    eq(notifications.isRead, false)
                )
            );

        return { success: true };
    }),
});
