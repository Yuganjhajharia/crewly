// DEV UTILITY — run with: npx tsx src/db/check.ts
// Do not import this file anywhere

import { db } from './index';
import { users, contractors, bookings } from './schema';
import { sql } from 'drizzle-orm';

async function check() {
  try {
    const allUsers = await db.select().from(users);

    const allContractors = await db.select().from(contractors);

    const allBookings = await db.select().from(bookings);

  } catch (err) {
    console.error('❌ Error:', err);
  }
  process.exit(0);
}

check();
