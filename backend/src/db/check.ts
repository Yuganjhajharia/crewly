import { db } from './index';
import { users, contractors, bookings } from './schema';
import { sql } from 'drizzle-orm';

async function check() {
  try {
    const allUsers = await db.select().from(users);
    console.log(`\n📋 USERS table: ${allUsers.length} rows`);
    allUsers.forEach(u => console.log(`  - ID:${u.id} | ${u.firstName} ${u.lastName} | ${u.email} | Role: ${u.role}`));

    const allContractors = await db.select().from(contractors);
    console.log(`\n📋 CONTRACTORS table: ${allContractors.length} rows`);
    allContractors.forEach(c => console.log(`  - ID:${c.id} | ${c.name} | ${c.trade} | £${c.dayRate}/day | Available: ${c.isAvailable}`));

    const allBookings = await db.select().from(bookings);
    console.log(`\n📋 BOOKINGS table: ${allBookings.length} rows`);

    console.log('\n✅ Database check complete!');
  } catch (err) {
    console.error('❌ Error:', err);
  }
  process.exit(0);
}

check();
