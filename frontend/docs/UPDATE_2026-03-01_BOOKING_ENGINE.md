# Crewly Update — 2026-03-01 — Phase 3: Booking Engine

## Changes Made

### Backend: Booking API (`bookings.ts`)
- **`requestBooking` mutation**: Clients can now create a real booking request. Validates that:
  - The contractor exists and is available
  - The client is not trying to book their own contractor
- **`updateStatus` mutation**: Vendors can accept/decline bookings, clients can cancel. Includes:
  - Role-based authorization (only vendor owner can accept/decline, only client can cancel)
  - **Automatic availability management**: When a booking is confirmed, the contractor is marked unavailable. When completed/declined/cancelled, the contractor becomes available again.
- **Enhanced `getMine` query**: Now joins with `contractors` and `users` tables to return contractor name, trade, and client company alongside the booking data.

### Frontend: Booking Form (`/book/[id]`)
- Replaced mock data with `trpc.contractors.getById` for the contractor sidebar.
- Form now submits via `trpc.bookings.requestBooking.useMutation` with loading/error states.
- Success screen shows confirmation and navigation links.

### Frontend: Incoming Requests (`/dashboard/requests`)
- **Accept/Decline buttons are now functional** — wired to `trpc.bookings.updateStatus`.
- Displays contractor name and client company from the enriched booking query.
- Automatically refreshes contractor availability caches on status change.

### Frontend: Active Assignments (`/dashboard/assignments`)
- Replaced mock data with live DB data via tRPC.
- Added "Mark Complete" button that moves a booking to `completed` status and frees up the contractor.

### Frontend: My Requests (`/dashboard/my-requests`)
- Replaced mock data with live DB data via tRPC.
- Added "Cancel Request" button for pending bookings.

## Business Logic Flow
```
Client browses marketplace → Finds contractor → Clicks "Request to Book"
→ Fills in form → Submits → Vendor sees "Incoming Request"
→ Vendor clicks "Accept" → Contractor marked unavailable → Shows in "Active Assignments"
→ Vendor clicks "Mark Complete" → Contractor available again
```
