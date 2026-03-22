"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const schema_1 = require("./schema");
async function check() {
    try {
        const allUsers = await index_1.db.select().from(schema_1.users);
        console.log(`\n📋 USERS table: ${allUsers.length} rows`);
        allUsers.forEach(u => console.log(`  - ID:${u.id} | ${u.firstName} ${u.lastName} | ${u.email} | Role: ${u.role}`));
        const allContractors = await index_1.db.select().from(schema_1.contractors);
        console.log(`\n📋 CONTRACTORS table: ${allContractors.length} rows`);
        allContractors.forEach(c => console.log(`  - ID:${c.id} | ${c.name} | ${c.trade} | £${c.dayRate}/day | Available: ${c.isAvailable}`));
        const allBookings = await index_1.db.select().from(schema_1.bookings);
        console.log(`\n📋 BOOKINGS table: ${allBookings.length} rows`);
        console.log('\n✅ Database check complete!');
    }
    catch (err) {
        console.error('❌ Error:', err);
    }
    process.exit(0);
}
check();
//# sourceMappingURL=check.js.map