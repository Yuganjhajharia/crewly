"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const drizzle_orm_1 = require("drizzle-orm");
async function migrate() {
    try {
        console.log('Migrating onboarding fields');
        await index_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false NOT NULL;`);
        await index_1.db.execute((0, drizzle_orm_1.sql) `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS counter_offer_rate INTEGER;`);
        console.log('Success');
    }
    catch (err) {
        console.error(err);
    }
    process.exit(0);
}
migrate();
//# sourceMappingURL=migrate-onboarding.js.map