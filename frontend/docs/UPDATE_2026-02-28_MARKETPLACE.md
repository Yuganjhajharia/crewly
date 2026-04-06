# Crewly Update — 2026-02-28 — Phase 2: Marketplace

## Changes Made

### Browse Marketplace Page (`/browse`)
- **Removed mock data fallback** — page now uses **exclusively real database data** via `trpc.contractors.getAll`.
- Fixed availability filter to use `isAvailable` (boolean) instead of the old `availabilityStatus` string.
- All filters (Trade, Availability, Day Rate range, Sort) work correctly with live data.
- Added proper loading spinner while data fetches.

### Contractor Profile Page (`/contractors/[id]`)
- **Removed mock data dependency** — page now uses `trpc.contractors.getById` to fetch the real contractor record.
- Added loading state and proper "not found" handling.
- Removed references to `rating`, `reviewCount`, `companyName`, and `certifications` which don't exist in the current DB schema (these are Phase 2 features for later).
- "Request to Book" button correctly checks `isAvailable` before being enabled.

## Why These Changes?
Previously, both pages relied on a hardcoded `mockContractors` array from `/lib/mock-data.ts`. This meant:
- Any contractor added via the "Add Contractor" form would NOT appear in the marketplace.
- The data shape was different from the real DB schema, causing TypeScript type mismatches.

Now, the marketplace is a **live reflection** of the database.
