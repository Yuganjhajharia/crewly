# Crewly Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]
### Added (Phase 1: Contractor Management)
- **Backend**: Added `create` mutation to `contractors` tRPC router to allow Vendors to insert contractors into the database.
- **Backend**: Added `updateAvailability` mutation with ownership verification — only the vendor who owns a contractor can toggle their status.
- **Frontend**: Submitting the "Add Contractor" form now communicates with the backend to save actual data.
- **Frontend**: "My Bench" page now fetches **real data** from the database via tRPC instead of mock data.
- **Frontend**: Added clickable availability toggle button on each contractor card (Available ↔ Assigned) that updates the database in real-time.

### Added (Phase 2: Marketplace)
- **Frontend**: Browse Marketplace (`/browse`) now uses **exclusively live database data** — no more mock fallback.
- **Frontend**: All filters (Trade, Availability, Day Rate range, Sort) work correctly with the real `isAvailable` field.
- **Frontend**: Contractor Profile page (`/contractors/[id]`) now fetches from `trpc.contractors.getById` with loading states and "not found" handling.
- **Docs**: Added `UPDATE_2026-02-28_MARKETPLACE.md` documenting all marketplace changes.

### Added (Phase 3: Booking Engine) - 2026-03-01
- **Backend**: `requestBooking` mutation — clients can create real booking requests with validation (contractor exists, is available, no self-booking).
- **Backend**: `updateStatus` mutation — role-based accept/decline/cancel with automatic contractor availability management.
- **Backend**: Enhanced `getMine` query joins contractor name, trade, and client company for display.
- **Frontend**: Booking form (`/book/[id]`) now submits real requests via tRPC with loading/error states.
- **Frontend**: Incoming Requests page has working Accept/Decline buttons connected to the backend.
- **Frontend**: Active Assignments page shows live data with "Mark Complete" button.
- **Frontend**: My Requests page shows live data with "Cancel Request" button for pending bookings.
- **Docs**: Added `UPDATE_2026-03-01_BOOKING_ENGINE.md` documenting all booking  changes.

### Added (Phase 4: Dashboard & Earnings) - 2026-03-01
- **Frontend**: Earnings page completely rewritten — calculates revenue from real booking data (dayRate × working days).
- **Frontend**: Utilization by Trade bar chart with gradient coloring and per-trade breakdowns.
- **Frontend**: Dashboard now shows contractor name in recent bookings section.
- **Docs**: Added `UPDATE_2026-03-01_DASHBOARD_EARNINGS.md`.

## [v1.0.0-auth-working] - 2026-02-28
### Added
- Working authentication system (Signup, Login) using JWT and bcrypt.
- Initial PostgreSQL Database schema with `users`, `contractors`, and `bookings` tables (via Drizzle ORM).
- Neon DB integration.
- Responsive landing page components.
- Dashboard shell and routing for Vendors and Clients.
- Working `/dashboard/bench` page displaying a mock list of contractors fetched from the database.
