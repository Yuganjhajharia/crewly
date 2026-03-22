"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const drizzle_orm_1 = require("drizzle-orm");
async function migrate() {
    try {
        console.log('🔄 Running Phase 1 migration — Adding new schema fields...');
        // ====================================================================
        // 1. USERS TABLE — Add currency column
        // ====================================================================
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE users ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR'
    `);
        console.log('✅ Users: added currency column');
        // ====================================================================
        // 2. CONTRACTORS TABLE — Add new columns
        // ====================================================================
        // Primary skill
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS primary_skill TEXT
    `);
        // Secondary skills
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS secondary_skills TEXT[]
    `);
        // Relevant experience
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS relevant_experience INTEGER
    `);
        // Location preference
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS location_preference TEXT DEFAULT 'open'
    `);
        // Specific locations (for onsite)
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS specific_locations TEXT[]
    `);
        // Rate type
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS rate_type TEXT DEFAULT 'daily' NOT NULL
    `);
        // Rate amount
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS rate_amount INTEGER
    `);
        // Availability type
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS availability_type TEXT DEFAULT 'immediate' NOT NULL
    `);
        // Available from date
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS available_from TIMESTAMP
    `);
        // Resume URL
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE contractors ADD COLUMN IF NOT EXISTS resume_url TEXT
    `);
        console.log('✅ Contractors: added all new columns');
        // ====================================================================
        // 3. BACKFILL: Populate new columns from existing data
        // ====================================================================
        // Copy trade to primary_skill where primary_skill is null
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      UPDATE contractors SET primary_skill = trade WHERE primary_skill IS NULL
    `);
        // Copy skills to secondary_skills where secondary_skills is null
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      UPDATE contractors SET secondary_skills = skills WHERE secondary_skills IS NULL
    `);
        // Copy day_rate to rate_amount where rate_amount is null
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      UPDATE contractors SET rate_amount = day_rate WHERE rate_amount IS NULL AND day_rate IS NOT NULL
    `);
        // Set availability_type from is_available
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      UPDATE contractors SET availability_type = CASE WHEN is_available = true THEN 'immediate' ELSE 'scheduled' END
      WHERE availability_type = 'immediate' AND is_available = false
    `);
        console.log('✅ Contractors: backfilled new columns from existing data');
        // ====================================================================
        // 4. BOOKINGS TABLE — Add negotiation fields
        // ====================================================================
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE bookings ADD COLUMN IF NOT EXISTS negotiated_rate INTEGER
    `);
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE bookings ADD COLUMN IF NOT EXISTS negotiated_rate_type TEXT
    `);
        console.log('✅ Bookings: added negotiation fields');
        // ====================================================================
        // 5. NOTIFICATIONS TABLE — Add related_requirement_id
        // ====================================================================
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_requirement_id INTEGER
    `);
        console.log('✅ Notifications: added related_requirement_id');
        // ====================================================================
        // 6. REQUIREMENTS TABLE — Create new table
        // ====================================================================
        await index_1.db.execute((0, drizzle_orm_1.sql) `
      CREATE TABLE IF NOT EXISTS requirements (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        skills_required TEXT[] NOT NULL,
        experience_min INTEGER,
        experience_max INTEGER,
        max_budget INTEGER,
        budget_rate_type TEXT DEFAULT 'monthly',
        work_mode TEXT DEFAULT 'open',
        target_location TEXT,
        tenure TEXT,
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        headcount INTEGER DEFAULT 1,
        visibility TEXT DEFAULT 'global' NOT NULL,
        targeted_vendor_ids INTEGER[],
        description TEXT,
        status TEXT DEFAULT 'open' NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
        console.log('✅ Requirements: created table');
        console.log('\n🎉 Phase 1 migration complete!');
    }
    catch (err) {
        console.error('❌ Migration error:', err);
    }
    process.exit(0);
}
migrate();
//# sourceMappingURL=migrate.js.map