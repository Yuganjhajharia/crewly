import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { bookings, contractors, users, notifications } from '../../db/schema';
import { eq, and, inArray, lt } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { sendEmail } from '../../services/email';

// Shared select fields for booking queries
const bookingSelectFields = {
  id: bookings.id,
  clientId: bookings.clientId,
  contractorId: bookings.contractorId,
  jobTitle: bookings.jobTitle,
  projectScope: bookings.projectScope,
  startDate: bookings.startDate,
  endDate: bookings.endDate,
  status: bookings.status,
  negotiatedRate: bookings.negotiatedRate,
  negotiatedRateType: bookings.negotiatedRateType,
  counterOfferRate: bookings.counterOfferRate,
  negotiationNote: bookings.negotiationNote,
  createdAt: bookings.createdAt,
  contractorName: contractors.name,
  contractorTrade: contractors.trade,
  contractorPrimarySkill: contractors.primarySkill,
  contractorRateType: contractors.rateType,
  contractorRateAmount: contractors.rateAmount,
  contractorDayRate: contractors.dayRate,
  contractorLocation: contractors.location,
  contractorExperience: contractors.experienceYears,
  contractorRelevantExperience: contractors.relevantExperience,    contractorVendorId: contractors.vendorId,  clientCompany: users.companyName,
  clientEmail: users.email,
} as const;

export const bookingsRouter = router({
  // Get all bookings where user is client OR owns the contractor
  // Includes contractor name and client company for display
  getMine: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.userId;

    // Auto mark expired confirmed projects as completed and trigger related workflows
    try {
      const pastDate = new Date();
      pastDate.setHours(0, 0, 0, 0);

      const expiredBookings = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.status, 'confirmed'),
            lt(bookings.endDate, pastDate)
          )
        );

      if (expiredBookings.length > 0) {
        // 1. Mark bookings as completed
        await db.update(bookings)
          .set({ status: 'completed' })
          .where(inArray(bookings.id, expiredBookings.map(b => b.id)));

        // 2. Automatically make the contractors available again
        await db.update(contractors)
          .set({ isAvailable: true, availabilityType: 'immediate' })
          .where(inArray(contractors.id, expiredBookings.map(b => b.contractorId)));

        // 3. Notify the clients that the project was auto-completed
        for (const b of expiredBookings) {
          await db.insert(notifications).values({
            userId: b.clientId,
            type: 'status_change',
            message: `Your booking has been automatically marked as completed.`,
            relatedBookingId: b.id,
          });

          const [cli] = await db.select().from(users).where(eq(users.id, b.clientId));
          if (cli?.email) {
            await sendEmail({
              to: cli.email,
              subject: 'Booking Automatically Completed',
              html: `<p>Your booking has been automatically marked as completed because the end date has passed.</p>`
            });
          }
        }
      }
    } catch (e) {
      console.error("Failed to auto-update expired projects", e);
    }

    // Get bookings where user is the client
    const clientBookings = await db
      .select(bookingSelectFields)
      .from(bookings)
      .leftJoin(contractors, eq(bookings.contractorId, contractors.id))
      .leftJoin(users, eq(bookings.clientId, users.id))
      .where(eq(bookings.clientId, userId));

    // Get bookings for contractors owned by this user (vendor side)
    const myContractors = await db
      .select({ id: contractors.id })
      .from(contractors)
      .where(eq(contractors.vendorId, userId));

    const contractorIds = myContractors.map((c) => c.id);

    let vendorBookings: typeof clientBookings = [];
    if (contractorIds.length > 0) {
      vendorBookings = await db
        .select(bookingSelectFields)
        .from(bookings)
        .leftJoin(contractors, eq(bookings.contractorId, contractors.id))
        .leftJoin(users, eq(bookings.clientId, users.id))
        .where(inArray(bookings.contractorId, contractorIds));
    }

    // Deduplicate (a user could be both client and vendor)
    const allBookings = [...clientBookings, ...vendorBookings];
    const seen = new Set<number>();
    return allBookings.filter((b) => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });
  }),

  // Client creates a booking request
  requestBooking: protectedProcedure
    .input(z.object({
      contractorId: z.number(),
      jobTitle: z.string().min(1, 'Job title is required'),
      projectScope: z.string().min(1, 'Project scope is required'),
      startDate: z.string(), // ISO date string
      endDate: z.string(),
      negotiatedRate: z.number().optional(),
      negotiatedRateType: z.enum(['hourly', 'daily', 'monthly']).optional(),
      negotiationNote: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify the contractor exists and is available
      const [contractor] = await db
        .select()
        .from(contractors)
        .where(eq(contractors.id, input.contractorId));

      if (!contractor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Contractor not found' });
      }

      // Check availability using new system (fallback to legacy)
      const isAvailableNow = contractor.availabilityType === 'immediate' || contractor.isAvailable;
      if (!isAvailableNow) {
        throw new TRPCError({ code: 'CONFLICT', message: 'This contractor is currently unavailable' });
      }

      // Allow booking own contractor for testing purposes
      /*
      if (contractor.vendorId === ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You cannot book your own contractor' });
      }
      */

      const [newBooking] = await db.insert(bookings).values({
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

      if (!newBooking) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create booking' });

      // Notify the vendor
      await db.insert(notifications).values({
        userId: contractor.vendorId, // Vendor owns the contractor
        type: 'booking_request',
        message: `${ctx.user.companyName} requested to book ${contractor.name} for ${input.jobTitle}`,
        relatedBookingId: newBooking.id,
      });

      const [vend] = await db.select().from(users).where(eq(users.id, contractor.vendorId));
      if (vend?.email) {
        await sendEmail({
          to: vend.email,
          subject: 'New Booking Request on Crewly',
          html: `<p>${ctx.user.companyName} has requested to book <b>${contractor.name}</b> for the role of ${input.jobTitle}.</p>
                 <p>Please log in to your dashboard to review and accept/decline this booking.</p>`
        });
      }

      return newBooking;
    }),

  // Vendor accepts or declines a booking
  updateStatus: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      status: z.enum(['confirmed', 'declined', 'completed', 'cancelled']),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get the booking
      const [booking] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, input.bookingId));

      if (!booking) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      }

      // Get the contractor to verify the vendor owns it
      const [contractor] = await db
        .select()
        .from(contractors)
        .where(eq(contractors.id, booking.contractorId));

      if (!contractor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Contractor not found' });
      }

      // Only the vendor who owns the contractor can accept/decline
      // OR the client who made the request can cancel
      const isVendor = contractor.vendorId === ctx.user.userId;
      const isClient = booking.clientId === ctx.user.userId;

      if (input.status === 'cancelled' && !isClient) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only the client can cancel a booking' });
      }

      if ((input.status === 'confirmed' || input.status === 'declined') && !isVendor) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only the vendor can accept or decline a booking' });
      }

      if (input.status === 'completed' && !isVendor) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only the vendor can mark a booking as completed' });
      }

      // Update the booking status
      const [updated] = await db
        .update(bookings)
        .set({ status: input.status })
        .where(eq(bookings.id, input.bookingId))
        .returning();

      // If confirmed, mark the contractor as unavailable
      if (input.status === 'confirmed') {
        await db
          .update(contractors)
          .set({ isAvailable: false, availabilityType: 'scheduled' })
          .where(eq(contractors.id, booking.contractorId));
      }

      // If completed or cancelled, mark the contractor as available again
      if (input.status === 'completed' || input.status === 'cancelled' || input.status === 'declined') {
        await db
          .update(contractors)
          .set({ isAvailable: true, availabilityType: 'immediate' })
          .where(eq(contractors.id, booking.contractorId));
      }

      // Notify the appropriate party based on status change
      if (input.status === 'confirmed') {
        await db.insert(notifications).values({
          userId: booking.clientId, // Notify Client
          type: 'booking_accepted',
          message: `${ctx.user.companyName} accepted your booking request for ${contractor.name}.`,
          relatedBookingId: booking.id,
        });

        const [cli] = await db.select().from(users).where(eq(users.id, booking.clientId));
        if (cli?.email) {
          await sendEmail({
            to: cli.email,
            subject: 'Booking Request Confirmed',
            html: `<p>Your booking request for <b>${contractor.name}</b> has been accepted by ${ctx.user.companyName}.</p>`
          });
        }
      } else if (input.status === 'declined') {
        await db.insert(notifications).values({
          userId: booking.clientId, // Notify Client
          type: 'booking_declined',
          message: `${ctx.user.companyName} declined your booking request for ${contractor.name}.`,
          relatedBookingId: booking.id,
        });

        const [cli] = await db.select().from(users).where(eq(users.id, booking.clientId));
        if (cli?.email) {
          await sendEmail({
            to: cli.email,
            subject: 'Booking Request Declined',
            html: `<p>Unfortunately, your booking request for <b>${contractor.name}</b> has been declined by ${ctx.user.companyName}.</p>`
          });
        }
      } else if (input.status === 'completed') {
        await db.insert(notifications).values({
          userId: booking.clientId, // Notify Client
          type: 'status_change',
          message: `Your booking for ${contractor.name} has been marked as completed.`,
          relatedBookingId: booking.id,
        });

        const [cli] = await db.select().from(users).where(eq(users.id, booking.clientId));
        if (cli?.email) {
          await sendEmail({
            to: cli.email,
            subject: 'Booking Completed',
            html: `<p>Your booking for <b>${contractor.name}</b> has been marked as completed.</p>`
          });
        }
      } else if (input.status === 'cancelled') {
        await db.insert(notifications).values({
          userId: contractor.vendorId, // Notify Vendor
          type: 'status_change',
          message: `${ctx.user.companyName} cancelled their booking request for ${contractor.name}.`,
          relatedBookingId: booking.id,
        });

        const [vend] = await db.select().from(users).where(eq(users.id, contractor.vendorId));
        if (vend?.email) {
          await sendEmail({
            to: vend.email,
            subject: 'Booking Request Cancelled',
            html: `<p>${ctx.user.companyName} has cancelled their booking request for <b>${contractor.name}</b>.</p>`
          });
        }
      }

      return updated;
    }),

  // Vendor proposes a counter offer
  counterOffer: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      counterOfferRate: z.number(),
      negotiationNote: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.bookingId));
      if (!booking) throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      
      const [contractor] = await db.select().from(contractors).where(eq(contractors.id, booking.contractorId));
      if (!contractor || contractor.vendorId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You are not authorized to negotiate this booking' });
      }

      const [updated] = await db.update(bookings)
        .set({
          counterOfferRate: input.counterOfferRate,
          negotiationNote: input.negotiationNote || null,
        })
        .where(eq(bookings.id, input.bookingId))
        .returning();

      // Notify Client
      await db.insert(notifications).values({
        userId: booking.clientId,
        type: 'status_change',
        message: `${ctx.user.companyName} sent a counter offer for ${contractor.name}.`,
        relatedBookingId: booking.id,
      });

      return updated;
    }),

  // Client accepts the counter offer
  acceptCounterOffer: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.bookingId));
      if (!booking) throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      
      if (booking.clientId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You are not authorized to accept this offer' });
      }

      if (!booking.counterOfferRate) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'No counter offer to accept' });
      }

      const [updated] = await db.update(bookings)
        .set({
          negotiatedRate: booking.counterOfferRate,
          counterOfferRate: null, // Clear counter offer
        })
        .where(eq(bookings.id, input.bookingId))
        .returning();

      return updated;
    }),
});
