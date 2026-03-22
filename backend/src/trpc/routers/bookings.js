"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const server_1 = require("@trpc/server");
const email_1 = require("../../services/email");
// Shared select fields for booking queries
const bookingSelectFields = {
    id: schema_1.bookings.id,
    clientId: schema_1.bookings.clientId,
    contractorId: schema_1.bookings.contractorId,
    jobTitle: schema_1.bookings.jobTitle,
    projectScope: schema_1.bookings.projectScope,
    startDate: schema_1.bookings.startDate,
    endDate: schema_1.bookings.endDate,
    status: schema_1.bookings.status,
    negotiatedRate: schema_1.bookings.negotiatedRate,
    negotiatedRateType: schema_1.bookings.negotiatedRateType,
    counterOfferRate: schema_1.bookings.counterOfferRate,
    negotiationNote: schema_1.bookings.negotiationNote,
    createdAt: schema_1.bookings.createdAt,
    contractorName: schema_1.contractors.name,
    contractorTrade: schema_1.contractors.trade,
    contractorPrimarySkill: schema_1.contractors.primarySkill,
    contractorRateType: schema_1.contractors.rateType,
    contractorRateAmount: schema_1.contractors.rateAmount,
    contractorDayRate: schema_1.contractors.dayRate,
    contractorLocation: schema_1.contractors.location,
    contractorExperience: schema_1.contractors.experienceYears,
    contractorRelevantExperience: schema_1.contractors.relevantExperience, contractorVendorId: schema_1.contractors.vendorId, clientCompany: schema_1.users.companyName,
    clientEmail: schema_1.users.email,
};
exports.bookingsRouter = (0, trpc_1.router)({
    // Get all bookings where user is client OR owns the contractor
    // Includes contractor name and client company for display
    getMine: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const userId = ctx.user.userId;
        // Auto mark expired confirmed projects as completed and trigger related workflows
        try {
            const pastDate = new Date();
            pastDate.setHours(0, 0, 0, 0);
            const expiredBookings = await db_1.db
                .select()
                .from(schema_1.bookings)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.bookings.status, 'confirmed'), (0, drizzle_orm_1.lt)(schema_1.bookings.endDate, pastDate)));
            if (expiredBookings.length > 0) {
                // 1. Mark bookings as completed
                await db_1.db.update(schema_1.bookings)
                    .set({ status: 'completed' })
                    .where((0, drizzle_orm_1.inArray)(schema_1.bookings.id, expiredBookings.map(b => b.id)));
                // 2. Automatically make the contractors available again
                await db_1.db.update(schema_1.contractors)
                    .set({ isAvailable: true, availabilityType: 'immediate' })
                    .where((0, drizzle_orm_1.inArray)(schema_1.contractors.id, expiredBookings.map(b => b.contractorId)));
                // 3. Notify the clients that the project was auto-completed
                for (const b of expiredBookings) {
                    await db_1.db.insert(schema_1.notifications).values({
                        userId: b.clientId,
                        type: 'status_change',
                        message: `Your booking has been automatically marked as completed.`,
                        relatedBookingId: b.id,
                    });
                    const [cli] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, b.clientId));
                    if (cli?.email) {
                        await (0, email_1.sendEmail)({
                            to: cli.email,
                            subject: 'Booking Automatically Completed',
                            html: `<p>Your booking has been automatically marked as completed because the end date has passed.</p>`
                        });
                    }
                }
            }
        }
        catch (e) {
            console.error("Failed to auto-update expired projects", e);
        }
        // Get bookings where user is the client
        const clientBookings = await db_1.db
            .select(bookingSelectFields)
            .from(schema_1.bookings)
            .leftJoin(schema_1.contractors, (0, drizzle_orm_1.eq)(schema_1.bookings.contractorId, schema_1.contractors.id))
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.bookings.clientId, schema_1.users.id))
            .where((0, drizzle_orm_1.eq)(schema_1.bookings.clientId, userId));
        // Get bookings for contractors owned by this user (vendor side)
        const myContractors = await db_1.db
            .select({ id: schema_1.contractors.id })
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, userId));
        const contractorIds = myContractors.map((c) => c.id);
        let vendorBookings = [];
        if (contractorIds.length > 0) {
            vendorBookings = await db_1.db
                .select(bookingSelectFields)
                .from(schema_1.bookings)
                .leftJoin(schema_1.contractors, (0, drizzle_orm_1.eq)(schema_1.bookings.contractorId, schema_1.contractors.id))
                .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.bookings.clientId, schema_1.users.id))
                .where((0, drizzle_orm_1.inArray)(schema_1.bookings.contractorId, contractorIds));
        }
        // Deduplicate (a user could be both client and vendor)
        const allBookings = [...clientBookings, ...vendorBookings];
        const seen = new Set();
        return allBookings.filter((b) => {
            if (seen.has(b.id))
                return false;
            seen.add(b.id);
            return true;
        });
    }),
    // Client creates a booking request
    requestBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        contractorId: zod_1.z.number(),
        jobTitle: zod_1.z.string().min(1, 'Job title is required'),
        projectScope: zod_1.z.string().min(1, 'Project scope is required'),
        startDate: zod_1.z.string(), // ISO date string
        endDate: zod_1.z.string(),
        negotiatedRate: zod_1.z.number().optional(),
        negotiatedRateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).optional(),
        negotiationNote: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        // Verify the contractor exists and is available
        const [contractor] = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, input.contractorId));
        if (!contractor) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Contractor not found' });
        }
        // Check availability using new system (fallback to legacy)
        const isAvailableNow = contractor.availabilityType === 'immediate' || contractor.isAvailable;
        if (!isAvailableNow) {
            throw new server_1.TRPCError({ code: 'CONFLICT', message: 'This contractor is currently unavailable' });
        }
        // Allow booking own contractor for testing purposes
        /*
        if (contractor.vendorId === ctx.user.userId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You cannot book your own contractor' });
        }
        */
        const [newBooking] = await db_1.db.insert(schema_1.bookings).values({
            clientId: ctx.user.userId,
            contractorId: input.contractorId,
            jobTitle: input.jobTitle,
            projectScope: input.projectScope,
            startDate: new Date(input.startDate),
            endDate: new Date(input.endDate),
            negotiatedRate: input.negotiatedRate || null,
            negotiatedRateType: input.negotiatedRateType || null,
            negotiationNote: input.negotiationNote || null,
            status: 'pending',
        }).returning();
        if (!newBooking)
            throw new server_1.TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create booking' });
        // Notify the vendor
        await db_1.db.insert(schema_1.notifications).values({
            userId: contractor.vendorId, // Vendor owns the contractor
            type: 'booking_request',
            message: `${ctx.user.companyName} requested to book ${contractor.name} for ${input.jobTitle}`,
            relatedBookingId: newBooking.id,
        });
        const [vend] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, contractor.vendorId));
        if (vend?.email) {
            await (0, email_1.sendEmail)({
                to: vend.email,
                subject: 'New Booking Request on Crewly',
                html: `<p>${ctx.user.companyName} has requested to book <b>${contractor.name}</b> for the role of ${input.jobTitle}.</p>
                 <p>Please log in to your dashboard to review and accept/decline this booking.</p>`
            });
        }
        return newBooking;
    }),
    // Vendor accepts or declines a booking
    updateStatus: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        bookingId: zod_1.z.number(),
        status: zod_1.z.enum(['confirmed', 'declined', 'completed', 'cancelled']),
    }))
        .mutation(async ({ ctx, input }) => {
        // Get the booking
        const [booking] = await db_1.db
            .select()
            .from(schema_1.bookings)
            .where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId));
        if (!booking) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        }
        // Get the contractor to verify the vendor owns it
        const [contractor] = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, booking.contractorId));
        if (!contractor) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Contractor not found' });
        }
        // Only the vendor who owns the contractor can accept/decline
        // OR the client who made the request can cancel
        const isVendor = contractor.vendorId === ctx.user.userId;
        const isClient = booking.clientId === ctx.user.userId;
        if (input.status === 'cancelled' && !isClient) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only the client can cancel a booking' });
        }
        if ((input.status === 'confirmed' || input.status === 'declined') && !isVendor) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only the vendor can accept or decline a booking' });
        }
        if (input.status === 'completed' && !isVendor) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only the vendor can mark a booking as completed' });
        }
        // Update the booking status
        const [updated] = await db_1.db
            .update(schema_1.bookings)
            .set({ status: input.status })
            .where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId))
            .returning();
        // If confirmed, mark the contractor as unavailable
        if (input.status === 'confirmed') {
            await db_1.db
                .update(schema_1.contractors)
                .set({ isAvailable: false, availabilityType: 'scheduled' })
                .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, booking.contractorId));
        }
        // If completed or cancelled, mark the contractor as available again
        if (input.status === 'completed' || input.status === 'cancelled' || input.status === 'declined') {
            await db_1.db
                .update(schema_1.contractors)
                .set({ isAvailable: true, availabilityType: 'immediate' })
                .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, booking.contractorId));
        }
        // Notify the appropriate party based on status change
        if (input.status === 'confirmed') {
            await db_1.db.insert(schema_1.notifications).values({
                userId: booking.clientId, // Notify Client
                type: 'booking_accepted',
                message: `${ctx.user.companyName} accepted your booking request for ${contractor.name}.`,
                relatedBookingId: booking.id,
            });
            const [cli] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, booking.clientId));
            if (cli?.email) {
                await (0, email_1.sendEmail)({
                    to: cli.email,
                    subject: 'Booking Request Confirmed',
                    html: `<p>Your booking request for <b>${contractor.name}</b> has been accepted by ${ctx.user.companyName}.</p>`
                });
            }
        }
        else if (input.status === 'declined') {
            await db_1.db.insert(schema_1.notifications).values({
                userId: booking.clientId, // Notify Client
                type: 'booking_declined',
                message: `${ctx.user.companyName} declined your booking request for ${contractor.name}.`,
                relatedBookingId: booking.id,
            });
            const [cli] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, booking.clientId));
            if (cli?.email) {
                await (0, email_1.sendEmail)({
                    to: cli.email,
                    subject: 'Booking Request Declined',
                    html: `<p>Unfortunately, your booking request for <b>${contractor.name}</b> has been declined by ${ctx.user.companyName}.</p>`
                });
            }
        }
        else if (input.status === 'completed') {
            await db_1.db.insert(schema_1.notifications).values({
                userId: booking.clientId, // Notify Client
                type: 'status_change',
                message: `Your booking for ${contractor.name} has been marked as completed.`,
                relatedBookingId: booking.id,
            });
            const [cli] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, booking.clientId));
            if (cli?.email) {
                await (0, email_1.sendEmail)({
                    to: cli.email,
                    subject: 'Booking Completed',
                    html: `<p>Your booking for <b>${contractor.name}</b> has been marked as completed.</p>`
                });
            }
        }
        else if (input.status === 'cancelled') {
            await db_1.db.insert(schema_1.notifications).values({
                userId: contractor.vendorId, // Notify Vendor
                type: 'status_change',
                message: `${ctx.user.companyName} cancelled their booking request for ${contractor.name}.`,
                relatedBookingId: booking.id,
            });
            const [vend] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, contractor.vendorId));
            if (vend?.email) {
                await (0, email_1.sendEmail)({
                    to: vend.email,
                    subject: 'Booking Request Cancelled',
                    html: `<p>${ctx.user.companyName} has cancelled their booking request for <b>${contractor.name}</b>.</p>`
                });
            }
        }
        return updated;
    }),
    // Vendor proposes a counter offer
    counterOffer: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        bookingId: zod_1.z.number(),
        counterOfferRate: zod_1.z.number(),
        negotiationNote: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const [booking] = await db_1.db.select().from(schema_1.bookings).where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId));
        if (!booking)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        const [contractor] = await db_1.db.select().from(schema_1.contractors).where((0, drizzle_orm_1.eq)(schema_1.contractors.id, booking.contractorId));
        if (!contractor || contractor.vendorId !== ctx.user.userId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You are not authorized to negotiate this booking' });
        }
        const [updated] = await db_1.db.update(schema_1.bookings)
            .set({
            counterOfferRate: input.counterOfferRate,
            negotiationNote: input.negotiationNote || null,
        })
            .where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId))
            .returning();
        // Notify Client
        await db_1.db.insert(schema_1.notifications).values({
            userId: booking.clientId,
            type: 'status_change',
            message: `${ctx.user.companyName} sent a counter offer for ${contractor.name}.`,
            relatedBookingId: booking.id,
        });
        return updated;
    }),
    // Client accepts the counter offer
    acceptCounterOffer: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        bookingId: zod_1.z.number(),
    }))
        .mutation(async ({ ctx, input }) => {
        const [booking] = await db_1.db.select().from(schema_1.bookings).where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId));
        if (!booking)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        if (booking.clientId !== ctx.user.userId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You are not authorized to accept this offer' });
        }
        if (!booking.counterOfferRate) {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'No counter offer to accept' });
        }
        const [updated] = await db_1.db.update(schema_1.bookings)
            .set({
            negotiatedRate: booking.counterOfferRate,
            counterOfferRate: null, // Clear counter offer
        })
            .where((0, drizzle_orm_1.eq)(schema_1.bookings.id, input.bookingId))
            .returning();
        return updated;
    }),
});
//# sourceMappingURL=bookings.js.map