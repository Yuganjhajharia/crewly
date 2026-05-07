# Crewly

A B2B contractor marketplace connecting **vendors** (staffing agencies) with **clients** (companies hiring contractors).

---

## Frontend Stack

| What | How |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | Custom UI kit (Radix UI primitives) |
| Animation | Framer Motion |
| Icons | Lucide React |
| State | Zustand + React Context (`AuthContext`) |
| API layer | tRPC v11 + TanStack React Query v5 |
| Forms | React Hook Form + Zod |
| File uploads | UploadThing (resumes) |
| Notifications | react-hot-toast |
| Data export | ExcelJS (CSV/Excel downloads) |

---

## Frontend Setup

### 1. Install dependencies

```bash
# From root (Turborepo installs everything)
npm install

# Or frontend only
cd frontend && npm install
```

### 2. Environment variables

Create `frontend/.env` (copy from `frontend/.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/trpc
```

In production, point this at your live backend (Render URL).

### 3. Run

```bash
# From root — starts frontend + backend together
npm run dev

# Frontend only
cd frontend && npm run dev
```

Frontend runs at **http://localhost:3000**

---

## Pages & Routes

### Public (no login required)

| Route | Page |
|---|---|
| `/` | Landing page (hero, features, industries, testimonials) |
| `/how-it-works` | Explainer page |
| `/browse` | Browse all contractors |
| `/industries` | Industries overview |
| `/pricing` | Pricing page |
| `/about` | About page |
| `/contact` | Contact page |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/login` | Login |
| `/signup` | Signup (multi-step form with OTP verification) |

### Dashboard (login required)

#### Vendor navigation

| Route | Label |
|---|---|
| `/dashboard` | Dashboard overview |
| `/dashboard/bench` | My Bench (available contractors) |
| `/dashboard/add-contractor` | Add Resource |
| `/dashboard/requests` | Incoming Requests |
| `/dashboard/opportunities` | Job Board (open requirements) |
| `/dashboard/my-network` | My Network (client connections) |
| `/dashboard/assignments` | Active Assignments |
| `/dashboard/earnings` | Earnings |

#### Client navigation

| Route | Label |
|---|---|
| `/dashboard` | Dashboard overview |
| `/dashboard/browse` | Browse Resources |
| `/dashboard/post-requirement` | Post Requirement |
| `/dashboard/my-requirements` | My Job Postings |
| `/dashboard/my-requests` | My Requests |
| `/dashboard/my-network` | My Network (vendor connections) |
| `/dashboard/projects` | Active Projects |

#### Shared

| Route | Label |
|---|---|
| `/dashboard/notifications` | Notifications |
| `/dashboard/settings` | Profile & Settings |

---

## Component Structure

```
frontend/src/
├── app/                        # Next.js App Router pages
│   ├── (auth)/                 # Login, Signup
│   ├── (public)/               # Landing + marketing pages
│   └── dashboard/              # All authenticated views
│
├── components/
│   ├── ui/                     # Base UI components
│   │   ├── button.tsx
│   │   ├── badge.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── tooltip.tsx
│   │   ├── skeleton.tsx
│   │   ├── empty-state.tsx
│   │   ├── file-upload.tsx
│   │   ├── notification-ticker.tsx
│   │   └── Magnetic.tsx
│   │
│   ├── layout/                 # Header, Footer
│   ├── sections/               # Landing page sections (Hero, Features, etc.)
│   ├── modals/                 # Sheets & modals (OnboardingWizard, ResumeViewer, etc.)
│   ├── features/               # Feature-specific components (auth, booking)
│   └── providers/              # SharedProviders (tRPC + React Query setup)
│
├── store/
│   └── AuthContext.tsx         # Auth state — user, token, activeRole
│
├── lib/
│   ├── trpc/                   # tRPC client setup
│   └── utils.ts                # cn() and helpers
│
└── constants/
    └── index.ts                # TRADES, SKILLS, LOCATIONS, CURRENCIES, etc.
```

---

## Auth & Roles

Auth state lives in `AuthContext` (`store/AuthContext.tsx`). It exposes:

```ts
user          // logged-in user object
token         // JWT (stored in localStorage)
isLoading     // hydration state
activeRole    // "vendor" | "client"
setActiveRole // switch role for dual accounts
login / logout / updateUser
```

Users can have one of three roles: **vendor**, **client**, or **both**. Dual-role users can toggle between views with `activeRole`.

---

## API Layer (tRPC)

All data fetching goes through tRPC. The client is set up in `lib/trpc/`. Available routers:

| Router | What it covers |
|---|---|
| `auth` | register, login, logout, OTP, onboarding |
| `users` | profile, settings |
| `contractors` | bench CRUD, availability, resume upload |
| `bookings` | request, confirm, decline, extend, complete |
| `requirements` | post, edit, close requirements |
| `proposals` | submit / manage proposals to requirements |
| `connections` | vendor-client network requests |
| `notifications` | list, mark read |

Usage pattern:

```tsx
const { data, isLoading } = trpc.contractors.getAll.useQuery();
const mutation = trpc.bookings.request.useMutation();
```

---

## Key Constants (`constants/index.ts`)

Pre-defined lists used throughout the UI:

- **`TRADES`** — contractor job types (e.g. SAP Consultant, Electrician, DevOps Engineer)
- **`SKILLS`** — searchable skill tags (React, AWS, AutoCAD, etc.)
- **`LOCATIONS`** — 90+ global cities for location fields
- **`CURRENCIES`** — INR, USD, GBP, EUR, AED, SAR, SGD, AUD, CAD
- **`RATE_TYPES`** — Hourly / Daily / Monthly
- **`WORK_MODES`** — Offshore / Onsite / Both
- **`BOOKING_STATUS`** / **`AVAILABILITY_STATUS`** — status labels + badge colors

---

## Backend (needed to run frontend)

The frontend calls a Fastify backend via tRPC. To run locally:

```bash
# Backend env: backend/.env
DATABASE_URL=postgres://user:password@host:5432/crewly
JWT_SECRET=your-strong-random-secret-here
```

Generate JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Push DB schema, then start:
```bash
cd backend
npm run db:push
npm run dev   # runs on http://localhost:3001
```

---

## Deployment

| Service | What |
|---|---|
| **Vercel** | Frontend — set `NEXT_PUBLIC_API_URL` to the Render backend URL |
| **Render** | Backend — build: `npm run build`, start: `npm run start` |
| **Neon** | PostgreSQL database |
