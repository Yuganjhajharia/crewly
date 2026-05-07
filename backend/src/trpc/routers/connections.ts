import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { connections, users, notifications } from '../../db/schema';
import { eq, and, or, desc, ilike, inArray, ne } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export const connectionsRouter = router({
  // Vendor: search clients by company name or email
  searchClients: protectedProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ ctx, input }) => {
      const q = input.query.trim();
      const userId = ctx.user.userId;

      const matches = await db
        .select({
          id: users.id,
          companyName: users.companyName,
          industry: users.industry,
          location: users.location,
          email: users.email,
          gstNumber: users.gstNumber,
        })
        .from(users)
        .where(
          and(
            or(
              ilike(users.companyName, `%${q}%`),
              ilike(users.email, `%${q}%`)
            ),
            or(eq(users.role, 'client'), eq(users.role, 'both')),
            ne(users.id, userId)
          )
        )
        .limit(10);

      if (matches.length === 0) return [];

      const matchIds = matches.map(m => m.id);
      const existing = await db
        .select({
          clientId: connections.clientId,
          status: connections.status,
        })
        .from(connections)
        .where(
          and(
            eq(connections.vendorId, userId),
            inArray(connections.clientId, matchIds)
          )
        );

      const statusMap = new Map(existing.map(e => [e.clientId, e.status]));
      return matches.map(m => ({
        ...m,
        existingStatus: statusMap.get(m.id) ?? null,
      }));
    }),

  // Client: search vendors by company name or email
  searchVendors: protectedProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ ctx, input }) => {
      const q = input.query.trim();
      const userId = ctx.user.userId;

      const matches = await db
        .select({
          id: users.id,
          companyName: users.companyName,
          industry: users.industry,
          location: users.location,
          email: users.email,
          gstNumber: users.gstNumber,
        })
        .from(users)
        .where(
          and(
            or(
              ilike(users.companyName, `%${q}%`),
              ilike(users.email, `%${q}%`)
            ),
            or(eq(users.role, 'vendor'), eq(users.role, 'both')),
            ne(users.id, userId)
          )
        )
        .limit(10);

      if (matches.length === 0) return [];

      const matchIds = matches.map(m => m.id);
      const existing = await db
        .select({
          vendorId: connections.vendorId,
          status: connections.status,
        })
        .from(connections)
        .where(
          and(
            eq(connections.clientId, userId),
            inArray(connections.vendorId, matchIds)
          )
        );

      const statusMap = new Map(existing.map(e => [e.vendorId, e.status]));
      return matches.map(m => ({
        ...m,
        existingStatus: statusMap.get(m.id) ?? null,
      }));
    }),

  // Vendor: send a connection request to a client (requires client approval)
  sendRequest: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.userId;

      if (userId === input.clientId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'You cannot connect with yourself' });
      }

      // Verify the target user is a client or both
      const [client] = await db
        .select({ id: users.id, companyName: users.companyName, role: users.role })
        .from(users)
        .where(eq(users.id, input.clientId));

      if (!client || (client.role !== 'client' && client.role !== 'both')) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Client not found' });
      }

      // Check for duplicate
      const [existing] = await db
        .select()
        .from(connections)
        .where(
          and(
            eq(connections.vendorId, userId),
            eq(connections.clientId, input.clientId)
          )
        );

      if (existing) {
        if (existing.status === 'approved') {
          throw new TRPCError({ code: 'CONFLICT', message: 'You are already connected with this client' });
        }
        if (existing.status === 'pending') {
          throw new TRPCError({ code: 'CONFLICT', message: 'A connection request is already pending' });
        }
        // If previously rejected, allow re-request by updating status back to pending
        const [updated] = await db
          .update(connections)
          .set({ status: 'pending', initiatedBy: 'vendor' })
          .where(eq(connections.id, existing.id))
          .returning();

        if (!updated) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update connection' });
        }

        await db.insert(notifications).values({
          userId: input.clientId,
          type: 'connection_request',
          message: `${ctx.user.companyName} wants to connect with you.`,
          relatedConnectionId: updated.id,
        });

        return updated;
      }

      const [newConnection] = await db
        .insert(connections)
        .values({
          vendorId: userId,
          clientId: input.clientId,
          initiatedBy: 'vendor',
          status: 'pending',
        })
        .returning();

      if (!newConnection) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create connection' });
      }

      await db.insert(notifications).values({
        userId: input.clientId,
        type: 'connection_request',
        message: `${ctx.user.companyName} wants to connect with you.`,
        relatedConnectionId: newConnection.id,
      });

      return newConnection;
    }),

  // Client: add a vendor directly (auto-approved, no request needed)
  addVendor: protectedProcedure
    .input(z.object({ vendorId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.userId;

      if (userId === input.vendorId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'You cannot connect with yourself' });
      }

      const [vendor] = await db
        .select({ id: users.id, companyName: users.companyName, role: users.role })
        .from(users)
        .where(eq(users.id, input.vendorId));

      if (!vendor || (vendor.role !== 'vendor' && vendor.role !== 'both')) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Vendor not found' });
      }

      // Check for duplicate
      const [existing] = await db
        .select()
        .from(connections)
        .where(
          and(
            eq(connections.vendorId, input.vendorId),
            eq(connections.clientId, userId)
          )
        );

      if (existing) {
        if (existing.status === 'approved') {
          throw new TRPCError({ code: 'CONFLICT', message: 'You are already connected with this vendor' });
        }
        // If there was a pending vendor request or a rejection, approve it now
        const [updated] = await db
          .update(connections)
          .set({ status: 'approved', initiatedBy: 'client' })
          .where(eq(connections.id, existing.id))
          .returning();

        if (!updated) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update connection' });
        }

        await db.insert(notifications).values({
          userId: input.vendorId,
          type: 'connection_approved',
          message: `${ctx.user.companyName} has added you to their network.`,
          relatedConnectionId: updated.id,
        });

        return updated;
      }

      const [newConnection] = await db
        .insert(connections)
        .values({
          vendorId: input.vendorId,
          clientId: userId,
          initiatedBy: 'client',
          status: 'approved',
        })
        .returning();

      if (!newConnection) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create connection' });
      }

      await db.insert(notifications).values({
        userId: input.vendorId,
        type: 'connection_approved',
        message: `${ctx.user.companyName} has added you to their network.`,
        relatedConnectionId: newConnection.id,
      });

      return newConnection;
    }),

  // Client: respond to a pending vendor connection request
  respond: protectedProcedure
    .input(z.object({
      connectionId: z.number(),
      action: z.enum(['approved', 'rejected']),
    }))
    .mutation(async ({ ctx, input }) => {
      const [connection] = await db
        .select()
        .from(connections)
        .where(eq(connections.id, input.connectionId));

      if (!connection) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Connection request not found' });
      }
      if (connection.clientId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'This request was not sent to you' });
      }
      if (connection.status !== 'pending') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'This request has already been responded to' });
      }

      const [updated] = await db
        .update(connections)
        .set({ status: input.action })
        .where(eq(connections.id, input.connectionId))
        .returning();

      const notifType = input.action === 'approved' ? 'connection_approved' : 'connection_rejected';
      const notifMsg = input.action === 'approved'
        ? `${ctx.user.companyName} approved your connection request.`
        : `${ctx.user.companyName} declined your connection request.`;

      await db.insert(notifications).values({
        userId: connection.vendorId,
        type: notifType,
        message: notifMsg,
        relatedConnectionId: connection.id,
      });

      return updated;
    }),

  // Both: get all approved connections
  getMyConnections: protectedProcedure
    .query(async ({ ctx }) => {
      const userId = ctx.user.userId;

      const results = await db
        .select({
          id: connections.id,
          status: connections.status,
          initiatedBy: connections.initiatedBy,
          createdAt: connections.createdAt,
          vendorId: connections.vendorId,
          clientId: connections.clientId,
          // The "other side" details will be resolved client-side from vendorId/clientId
          otherCompanyName: users.companyName,
          otherIndustry: users.industry,
          otherLocation: users.location,
          otherRole: users.role,
          otherEmail: users.email,
          otherGST: users.gstNumber,
        })
        .from(connections)
        .leftJoin(
          users,
          or(
            and(eq(connections.vendorId, userId), eq(users.id, connections.clientId)),
            and(eq(connections.clientId, userId), eq(users.id, connections.vendorId))
          )
        )
        .where(
          and(
            or(eq(connections.vendorId, userId), eq(connections.clientId, userId)),
            eq(connections.status, 'approved')
          )
        )
        .orderBy(desc(connections.createdAt));

      return results;
    }),

  // Client: get pending incoming vendor connection requests
  getPendingRequests: protectedProcedure
    .query(async ({ ctx }) => {
      const results = await db
        .select({
          id: connections.id,
          createdAt: connections.createdAt,
          vendorId: connections.vendorId,
          vendorCompany: users.companyName,
          vendorIndustry: users.industry,
          vendorLocation: users.location,
          vendorGST: users.gstNumber,
        })
        .from(connections)
        .leftJoin(users, eq(connections.vendorId, users.id))
        .where(
          and(
            eq(connections.clientId, ctx.user.userId),
            eq(connections.status, 'pending'),
            eq(connections.initiatedBy, 'vendor')
          )
        )
        .orderBy(desc(connections.createdAt));

      return results;
    }),

  // Vendor: get their own outgoing pending requests
  getMyPendingOutgoing: protectedProcedure
    .query(async ({ ctx }) => {
      const results = await db
        .select({
          id: connections.id,
          createdAt: connections.createdAt,
          clientId: connections.clientId,
          clientCompany: users.companyName,
          clientIndustry: users.industry,
          clientLocation: users.location,
        })
        .from(connections)
        .leftJoin(users, eq(connections.clientId, users.id))
        .where(
          and(
            eq(connections.vendorId, ctx.user.userId),
            eq(connections.status, 'pending')
          )
        )
        .orderBy(desc(connections.createdAt));

      return results;
    }),

  // Either side: remove an approved connection
  removeConnection: protectedProcedure
    .input(z.object({ connectionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const [connection] = await db
        .select()
        .from(connections)
        .where(eq(connections.id, input.connectionId));

      if (!connection) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Connection not found' });
      }
      if (connection.vendorId !== ctx.user.userId && connection.clientId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'This is not your connection' });
      }

      await db.delete(connections).where(eq(connections.id, input.connectionId));
      return { success: true };
    }),

  // Vendor: cancel a pending outgoing request
  cancelRequest: protectedProcedure
    .input(z.object({ connectionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const [connection] = await db
        .select()
        .from(connections)
        .where(eq(connections.id, input.connectionId));

      if (!connection) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Connection request not found' });
      }
      if (connection.vendorId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'This is not your request' });
      }
      if (connection.status !== 'pending') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Only pending requests can be cancelled' });
      }

      await db.delete(connections).where(eq(connections.id, input.connectionId));
      return { success: true };
    }),
});
