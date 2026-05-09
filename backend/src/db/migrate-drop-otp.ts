import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
  try {
    console.log('Dropping OTP columns from users table...');

    await db.execute(sql`ALTER TABLE users DROP COLUMN IF EXISTS otp_code`);
    console.log('Users: dropped otp_code');

    await db.execute(sql`ALTER TABLE users DROP COLUMN IF EXISTS otp_expires_at`);
    console.log('Users: dropped otp_expires_at');

    console.log('\nMigration complete.');
  } catch (err) {
    console.error('Migration error:', err);
  }
  process.exit(0);
}

migrate();
