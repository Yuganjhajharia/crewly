"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("./src/db");
const schema_1 = require("./src/db/schema");
async function reset() {
    await db_1.db.update(schema_1.contractors).set({ isAvailable: true });
    await db_1.db.delete(schema_1.bookings).where(undefined); // Clear all bookings
    console.log('Contractors set to available, bookings cleared.');
    process.exit(0);
}
reset();
//# sourceMappingURL=reset-db.js.map