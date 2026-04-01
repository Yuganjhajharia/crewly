
import { db } from "../src/db";
import { contractors, bookings, proposals, notifications } from "../src/db/schema";
import { isNull, or, eq, inArray } from "drizzle-orm";

async function cleanup() {
  console.log("🚀 Starting deep cascading resume cleanup...");
  
  try {
    // 1. Find contractors to delete
    const victims = await db.select({ id: contractors.id })
      .from(contractors)
      .where(
        or(
          isNull(contractors.resumeUrl),
          eq(contractors.resumeUrl, "")
        )
      );
    
    if (victims.length === 0) {
      console.log("✅ No contractors found without resumes.");
      process.exit(0);
    }

    const victimIds = victims.map(v => v.id);
    console.log(`🔍 Found ${victimIds.length} contractors to remove: ${victimIds.join(", ")}`);

    // 2. Find associated bookings for notification cleanup
    const victimBookings = await db.select({ id: bookings.id })
      .from(bookings)
      .where(inArray(bookings.contractorId, victimIds));
    const victimBookingIds = victimBookings.map(b => b.id);

    // 3. Delete Notifications
    if (victimBookingIds.length > 0) {
      console.log("🔔 Removing associated notifications...");
      const deletedNotifications = await db.delete(notifications)
        .where(inArray(notifications.relatedBookingId, victimBookingIds))
        .returning();
      console.log(`   - Deleted ${deletedNotifications.length} notifications.`);
    }

    // 4. Delete Bookings
    if (victimBookingIds.length > 0) {
      console.log("📑 Removing associated bookings...");
      const deletedBookings = await db.delete(bookings)
        .where(inArray(bookings.id, victimBookingIds))
        .returning();
      console.log(`   - Deleted ${deletedBookings.length} bookings.`);
    }

    // 5. Delete Proposals
    console.log("📄 Removing associated proposals...");
    const deletedProposals = await db.delete(proposals)
      .where(inArray(proposals.contractorId, victimIds))
      .returning();
    console.log(`   - Deleted ${deletedProposals.length} proposals.`);

    // 6. Finally delete Contractors
    console.log("👷 Removing contractors...");
    const deletedContractors = await db.delete(contractors)
      .where(inArray(contractors.id, victimIds))
      .returning();
    console.log(`✅ Cleanup complete! Removed ${deletedContractors.length} contractors.`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Cleanup failed with ERROR:", error);
    if (error instanceof Error) {
        console.error("   Message:", error.message);
        console.error("   Stack:", error.stack);
    }
    process.exit(1);
  }
}

cleanup();
