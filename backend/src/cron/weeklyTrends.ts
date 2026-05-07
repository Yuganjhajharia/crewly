import cron from 'node-cron';
import { db } from '../db';
import { contractors, requirements, bookings } from '../db/schema';
import { count, gte, eq } from 'drizzle-orm';
import { postToLinkedIn } from '../services/linkedinService';

export function startWeeklyCron(): void {
  // Every Monday at 9:00 AM server time
  cron.schedule('0 9 * * 1', async () => {
    try {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const dateStr = now.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      const [{ value: totalContractors }] = await db
        .select({ value: count() })
        .from(contractors)
        .where(eq(contractors.isAvailable, true));

      const [{ value: newRequirements }] = await db
        .select({ value: count() })
        .from(requirements)
        .where(gte(requirements.createdAt, weekAgo));

      const [{ value: newBookings }] = await db
        .select({ value: count() })
        .from(bookings)
        .where(gte(bookings.createdAt, weekAgo));

      await postToLinkedIn(
        `📊 Crewlyy Weekly Trends — ${dateStr}\n` +
        `📋 New Requirements Posted: ${newRequirements}\n` +
        `🤝 Successful Bookings: ${newBookings}\n` +
        `👥 Total Contractors Available: ${totalContractors}\n` +
        `🔗 www.crewlyy.com\n` +
        `#ContractorMarketplace #Staffing #WeeklyTrends #Crewlyy`
      );
    } catch (err) {
      console.error('[weekly-cron] Error generating weekly trends post:', err);
    }
  });

  console.log('[weekly-cron] Weekly LinkedIn trends cron scheduled (Mondays at 9:00 AM)');
}
