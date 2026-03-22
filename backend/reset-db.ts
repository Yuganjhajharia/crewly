import { db } from './src/db';
import { contractors, bookings } from './src/db/schema';

async function reset() {
    await db.update(contractors).set({ isAvailable: true });
    await db.delete(bookings).where(undefined); // Clear all bookings
    console.log('Contractors set to available, bookings cleared.');
    process.exit(0);
}
reset();
