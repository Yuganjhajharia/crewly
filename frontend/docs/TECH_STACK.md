# CREWLY – COMPLETE TECH STACK DOCUMENT (2026–2027)

## 1. CORE ARCHITECTURE OVERVIEW
**Pattern:** Monorepo (Turborepo)
**Architecture:** Decoupled Frontend & Backend (API-First)
**Deployment:** Vercel (Frontend) + Render/Railway (Backend) + Neon (Database)

---

## 2. FRONTEND (CLIENT & VENDOR WEB APP)
**Framework:** Next.js 15 (App Router)
**Language:** TypeScript (Strict Mode)
**State Management:**
- Server State: React Query (TanStack Query v5)
- Client State: Zustand (for UI toggles, dual-role switching)
**Styling & UI:**
- CSS Framework: Tailwind CSS v4
- Component Library: shadcn/ui (Radix UI primitives)
- Icons: Lucide React
- Animations: Framer Motion (subtle page transitions)
**Forms & Validation:**
- Form Handler: React Hook Form
- Schema Validation: Zod

---

## 3. BACKEND (API & BUSINESS LOGIC)
**Framework:** Fastify (Node.js) OR Next.js Route Handlers (if keeping it purely serverless initially)
*Recommendation: Start with Next.js Route Handlers + tRPC for speed, migrate to Fastify if WebSockets/heavy background jobs become necessary.*
**API Paradigm:** tRPC (End-to-end typesafe APIs)
**Language:** TypeScript
**Authentication & Authorization:**
- Provider: Supabase Auth OR Clerk
- Role Management: Custom JWT Claims (Vendor, Client, Both)
**Database ORM:** Drizzle ORM (Typesafe, lightweight, fast)

---

## 4. DATABASE & STORAGE
**Primary Database:** PostgreSQL 16
**Hosting:** Neon (Serverless Postgres - scales to zero, branching for dev/staging)
**File Storage (Avatars, Certifications):**
- Provider: AWS S3 OR Supabase Storage
- CDN: Cloudflare

---

## 5. REAL-TIME & NOTIFICATIONS
**Real-Time Engine:** Supabase Realtime OR Pusher
- *Use Case:* Instant status updates (Available → On Assignment), live chat (Phase 2).
**Email Provider:** Resend (React Email for templates)
- *Use Case:* Booking requests, welcome emails, password resets.
**SMS (Optional/Phase 2):** Twilio
- *Use Case:* Urgent booking alerts.

---

## 6. DEVOPS, HOSTING & CI/CD
**Frontend Hosting:** Vercel
**Backend Hosting (if separate):** Railway or Render
**Version Control:** GitHub
**CI/CD Pipeline:** GitHub Actions
- Linting (ESLint)
- Formatting (Prettier)
- Type Checking (tsc)
- Automated Testing
**Package Manager:** pnpm (Faster, strict dependency resolution)

---

## 7. OBSERVABILITY & ANALYTICS
**Error Tracking:** Sentry
**Product Analytics:** PostHog (Open-source, great for B2B tracking)
**Performance Monitoring:** Vercel Analytics / Web Vitals

---

## 8. THIRD-PARTY INTEGRATIONS (PHASE 2/3)
**Payments & Escrow:** Stripe Connect (Custom accounts for Vendors)
**Identity Verification:** Onfido or Stripe Identity (KYC for contractors)
**Calendar Sync:** Cronofy or Google Calendar API

---

## 9. WHY THIS STACK? (THE RATIONALE)
1. **Next.js 15 + React 19:** Best-in-class SEO for the public marketplace, excellent developer experience, and built-in performance optimizations.
2. **Tailwind v4 + shadcn/ui:** Rapid UI development without sacrificing customizability. Looks professional out-of-the-box.
3. **tRPC + Drizzle ORM:** Absolute type safety from the database to the frontend button. If a database column changes, the frontend build fails, preventing runtime bugs.
4. **Neon Postgres:** Serverless architecture means you only pay for what you use, and database branching makes staging environments trivial.
5. **Zustand + React Query:** Eliminates Redux boilerplate. React Query handles caching and loading states for the marketplace perfectly.