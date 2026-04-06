# ?? Crewly - B2B Workforce Allocation Platform

Crewly is a comprehensive dual-sided marketplace and workforce management platform. It seamlessly connects **Vendors** (agencies with benched contractors/resources) with **Clients** (companies needing specialized talent for projects). 

## ??? Tech Stack

### Frontend (Client Application)
* **Framework:** Next.js (App Router)
* **Styling:** Tailwind CSS
* **State Management:** Zustand
* **Data Fetching:** tRPC Client & React Query
* **Icons:** Lucide React
* **Hosting:** Vercel

### Backend (API Server)
* **Framework:** Node.js & Fastify
* **API Paradigm:** tRPC (TypeScript Remote Procedure Call)
* **Validation:** Zod
* **Email Services:** Nodemailer (SMTP)
* **Hosting:** Render

### Database
* **Database:** PostgreSQL (Hosted on Neon)
* **ORM:** Drizzle ORM
* **Schema Management:** Drizzle Kit

---

## ? Core Features & Functions

### ?? Vendor Portal (Resource Management)
* **Bench Management:** View and manage full team bench availability.
* **Onboarding Wizard:** Multi-step fluid form to add new resources/contractors with targeted skills, rates, and experience.
* **Booking Management:** Receive incoming booking requests; accept, decline, or negotiate terms.
* **Active Assignments Dashboard:** Track all contractors currently deployed on client projects.
* **Financial Rollup:** Real-time projected monthly revenue forecasting based on active assigned daily/hourly rates.

### ?? Client Portal (Hiring & Engagement)
* **Resource Discovery:** Browse the marketplace for available contractors across different vendors.
* **Booking Engine:** Request to book contractors, define project timelines (Start Date, End Date), and outline scopes.
* **Request Tracking:** Monitor pending requests and history.
* **Project Management:** Track **Active & Upcoming Projects** natively.
* **Spend Analytics:** Estimated monthly expense forecasting based on actively contracted resources.

### ?? Shared & System Features
* **Hybrid Authentication Accounts:** Users can act strictly as a Client, a Vendor, or **Both** under a single account.
* **Automated Status Workflows:** Background lifecycle transitions (e.g., auto-marking expired confirmed bookings as 'Completed' and resetting contractor availability).
* **Notification System:** In-app notifications and corresponding automated Email alerts for booking requests, confirmations, and declines.
* **CSV Exports:** One-click financial and project data exporting right from the dashboard.

---

## ?? Project Structure

\\\	ext
crewly/
+-- backend/
¦   +-- src/
¦   ¦   +-- db/            # Drizzle ORM schema, migrations, and seed scripts
¦   ¦   +-- services/      # Business logic (e.g., email.ts)
¦   ¦   +-- trpc/
¦   ¦   ¦   +-- routers/   # tRPC Routers (auth, bookings, contractors, notifications)
¦   ¦   ¦   +-- index.ts   # Core router configuration
¦   ¦   +-- index.ts       # Fastify server entry point
¦   +-- drizzle.config.js  # DB Configuration
¦   +-- package.json
¦
+-- frontend/
¦   +-- src/
¦   ¦   +-- app/           # Next.js App Router Pages
¦   ¦   ¦   +-- (auth)/    # Login/Signup flows
¦   ¦   ¦   +-- (public)/  # Public marketplace & contractor profiles
¦   ¦   ¦   +-- dashboard/ # Authenticated Client/Vendor Dashboards
¦   ¦   +-- components/    # Reusable React components (UI, Layout, Modals)
¦   ¦   +-- store/         # Zustand & Context State (AuthContext)
¦   ¦   +-- lib/           # TRPC & Utility functions
¦   +-- package.json
¦
+-- package.json           # Root Monorepo configuration
\\\

---

## ?? Getting Started (Local Development)

### 1. Prerequisites
* Node.js (v18+)
* PostgreSQL Database (Local or Neon)

### 2. Environment Variables
You will need to create \.env\ files in both \rontend\ and \ackend\ directories.

**Backend (\ackend/.env\):** Required variables including \DATABASE_URL\, \JWT_SECRET\, \SMTP_HOST\, \SMTP_USER\, and \SMTP_PASS\.
**Frontend (\rontend/.env.local\):** Requires \NEXT_PUBLIC_API_URL\ pointing to the backend tRPC endpoint.

### 3. Installation
Install dependencies:
\\\ash
npm install
cd frontend && npm install
cd ../backend && npm install
\\\

### 4. Database Setup
Push the Drizzle schema to your database:
\\\ash
cd backend
npx drizzle-kit push:pg
\\\

### 5. Running the Application
From the root directory, you can run the provided start script:
\\\ash
./start-dev.ps1
# OR run manually in two terminals:
# Terminal 1: cd backend && npm run dev
# Terminal 2: cd frontend && npm run dev
\\\

## ?? Deployment Strategy
* **Database:** Connect your Neon database string to your backend.
* **Backend:** Deploy the Fastify Node.js server via **Render**. Ensure the start command is \
pm run build && npm run start\.
* **Frontend:** Deploy the Next.js application via **Vercel**. Ensure \NEXT_PUBLIC_API_URL\ is set to your live Render backend URL.

