"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
exports.notificationsRouter = (0, trpc_1.router)({
    getMine: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        return await db_1.db
            .select()
            .from(schema_1.notifications)
            .where((0, drizzle_orm_1.eq)(schema_1.notifications.userId, ctx.user.userId))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.notifications.createdAt));
    }),
    markRead: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.number() }))
        .mutation(async ({ ctx, input }) => {
        // Ensure the user owns this notification
        const [notification] = await db_1.db
            .update(schema_1.notifications)
            .set({ isRead: true })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notifications.id, input.id), (0, drizzle_orm_1.eq)(schema_1.notifications.userId, ctx.user.userId)))
            .returning();
        return notification;
    }),
    markAllRead: trpc_1.protectedProcedure.mutation(async ({ ctx }) => {
        await db_1.db
            .update(schema_1.notifications)
            .set({ isRead: true })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notifications.userId, ctx.user.userId), (0, drizzle_orm_1.eq)(schema_1.notifications.isRead, false)));
        return { success: true };
    }),
});
//# sourceMappingURL=notifications.js.map