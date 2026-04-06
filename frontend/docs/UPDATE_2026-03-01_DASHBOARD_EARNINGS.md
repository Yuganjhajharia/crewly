# Crewly Update — 2026-03-01 — Phase 4: Dashboard & Earnings

## Changes Made

### Earnings Page (Complete Rewrite)
- **Removed all mock data** — the page now calculates revenue from real booking data.
- **Revenue calculation**: Estimates earnings based on `contractor.dayRate × working days` (weekday-adjusted duration).
- **KPIs now data-driven**:
  - Confirmed Revenue: Sum of confirmed/completed booking values
  - Pending Revenue: Sum of pending booking values
  - Avg Booking Value: Average across confirmed bookings
  - Utilization Rate: Percentage of contractors currently on assignment
- **Utilization by Trade chart**: CSS gradient bar chart showing assignment rate per trade, with color coding (green >75%, amber 40-75%, gray <40%)
- **Booking History**: Lists all bookings with estimated value, contractor name, dates, and status badges.

### Dashboard Enhancements
- Recent Bookings section now displays **contractor name** alongside dates (from enriched `getMine` join data).

## Why Revenue is Estimated
The current DB schema doesn't include a `budget` field on bookings. Revenue is estimated using `contractor.dayRate × weekdays in booking range`. When a payment system is integrated later, actual revenue can replace these estimates.
