import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
  try {
    console.log('Migrating onboarding fields');
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false NOT NULL;`);
    await db.execute(sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS counter_offer_rate INTEGER;`);
    console.log('Success');
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}
migrate();
