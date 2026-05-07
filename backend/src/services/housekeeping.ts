import { db } from '../db';
import { bookings, contractors, users, notifications } from '../db/schema';
import { eq, and, inArray, lt } from 'drizzle-orm';
import { sendEmail } from './email';

/**
 * Housekeeping: auto-complete expired bookings.
 * Runs as a server-level scheduled task (not inside a request handler)
 * to prevent duplicate processing across concurrent user requests.
 */
export async function runHousekeeping() {
  try {
    const pastDate = new Date();
    pastDate.setUTCHours(0, 0, 0, 0);

    const expiredBookings = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.status, 'confirmed'),
          lt(bookings.endDate, pastDate)
        )
      );

    if (expiredBookings.length === 0) return;

    console.log(`[housekeeping] Found ${expiredBookings.length} expired bookings to process.`);

    // 1. Mark bookings as completed and update contractors in parallel
    await Promise.all([
      db.update(bookings)
        .set({ status: 'completed' })
        .where(inArray(bookings.id, expiredBookings.map(b => b.id))),
      db.update(contractors)
        .set({ isAvailable: true, availabilityType: 'immediate' })
        .where(inArray(contractors.id, expiredBookings.map(b => b.contractorId)))
    ]);

    // 2. Notify clients
    const notificationsData = expiredBookings.map(b => ({
      userId: b.clientId,
      type: 'status_change',
      message: `Your booking has been automatically marked as completed.`,
      relatedBookingId: b.id,
    }));

    if (notificationsData.length > 0) {
      await db.insert(notifications).values(notificationsData);
    }

    // 3. Send emails concurrently (non-blocking)
    const emailPromises = expiredBookings.map(async (b) => {
      const [cli] = await db.select().from(users).where(eq(users.id, b.clientId));
      if (!cli) {
        console.warn(`[housekeeping] Client ${b.clientId} not found for booking ${b.id}`);
        return;
      }
      if (cli.email) {
        return sendEmail({
          to: cli.email,
          subject: 'Booking Automatically Completed',
          html: `<p>Your booking has been automatically marked as completed because the end date has passed.</p>`
        });
      }
    });

    await Promise.allSettled(emailPromises);
    console.log(`[housekeeping] Processed ${expiredBookings.length} expired bookings successfully.`);
  } catch (e) {
    console.error("[housekeeping] Failed to auto-update expired projects:", e);
  }
}
