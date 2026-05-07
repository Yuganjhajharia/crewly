import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
  try {
    console.log('🔄 Running connections migration...');

    // 1. Add gst_number to users
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS gst_number TEXT
    `);
    console.log('✅ Users: added gst_number column');

    // 2. Add related_connection_id to notifications
    await db.execute(sql`
      ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_connection_id INTEGER
    `);
    console.log('✅ Notifications: added related_connection_id column');

    // 3. Create connections table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS connections (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER NOT NULL REFERENCES users(id),
        client_id INTEGER NOT NULL REFERENCES users(id),
        initiated_by TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(vendor_id, client_id)
      )
    `);
    console.log('✅ Connections: created table');

    console.log('\n🎉 Connections migration complete!');
  } catch (err) {
    console.error('❌ Migration error:', err);
  }
  process.exit(0);
}

migrate();
