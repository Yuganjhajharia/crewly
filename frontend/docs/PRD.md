# PRODUCT REQUIREMENT DOCUMENT (PRD)

## Crewly
**“Find Your Crew, Instantly.”**

---

## 1. PROJECT OVERVIEW

### 1.1 Project Name
Crewly

### 1.2 Brief Description
Crewly is a B2B contractor marketplace platform that connects companies needing skilled contractors with staffing agencies and companies that have available contractors on their bench.

The platform enables:
- Real-time contractor availability visibility
- Transparent day-rate pricing
- Instant digital booking
- Dual-role accounts (hire + list)

### 1.3 Business Goals & Objectives

**Primary Goals**
1. Reduce contractor idle time by 30%+
2. Reduce hiring time from days to under 1 hour
3. Create a transparent digital marketplace
4. Enable companies to both hire and list contractors
5. Reach £50k+ monthly gross booking value by Month 6

**Secondary Goals**
- Build network effects between vendors and clients
- Increase repeat booking rate (20%+)
- Maintain 60%+ booking acceptance rate

### 1.4 Target Audience & User Personas

**Persona 1: Vendor (Staffing Agency Owner)**
- **Industry:** Construction / Engineering / IT
- **Pain Points:**
  - Contractors sitting idle
  - Manual outreach to find work
  - Revenue leakage during bench time
- **Goal:**
  - Monetize idle contractors quickly
  - Increase utilization rate

**Persona 2: Client (Operations Manager / Project Manager)**
- **Industry:** Construction / Manufacturing / Infrastructure
- **Pain Points:**
  - Calling multiple agencies
  - Delays in contractor availability confirmation
  - Budget unpredictability
- **Goal:**
  - Hire skilled contractors instantly
  - Know pricing upfront
  - Avoid coordination delays

**Persona 3: Dual-Role Company**
- **Description:** Company that sometimes has idle workers and sometimes needs contractors.
- **Goal:**
  - Operate in both roles using one account
  - Track both bench and hiring activity

---

## 2. CORE FEATURES

Below is the complete list of website features with priority and functional description.

### 2.1 User Authentication & Role Selection
**Priority:** Must-Have
**Description:**
- Users can sign up as:
  - Vendor
  - Client
  - Both
- Email verification required
- Role-based dashboard access

### 2.2 Contractor Listing & Management
**Priority:** Must-Have
**Vendors Can:**
- Add contractor
- Edit contractor details
- Archive contractor
- Toggle availability

**Required Fields:**
- Name
- Trade
- Skills
- Experience (years)
- Certifications
- Location
- Day Rate
- Availability Status
- Short Bio

**How It Works:**
1. Vendor clicks “Add Contractor”
2. Fills form
3. Submits
4. Contractor appears in dashboard + marketplace (if available)

### 2.3 Real-Time Availability System
**Priority:** Must-Have
**Status Types:**
- Available
- On Assignment
- Archived

**Rules:**
- Accept booking → Auto mark “On Assignment”
- Decline → Remains Available
- Project completion → Vendor toggles back to Available
- Prevent double booking

### 2.4 Contractor Browse & Search
**Priority:** Must-Have
**Search By:**
- Name
- Trade
- Skills
- Location

**Filters:**
- Trade
- Rate range
- Experience
- Availability
- Certifications

**Sort Options:**
- Relevance
- Rate (Low → High)
- Rate (High → Low)
- Newest

**Display:**
- Grid view
- List view toggle
- 20 results per page

### 2.5 Booking Request System
**Priority:** Must-Have
**Client Can:**
- Click “Request to Book”
- Fill booking form

**Booking Form Fields:**
- Job Title
- Project Scope
- Start Date
- End Date
- Budget
- Notes

**Status Flow:**
- Pending
- Confirmed
- Declined
- Completed
- Cancelled

**Automation:**
- Accept → Contractor becomes unavailable
- Notifications sent to both parties

### 2.6 Dual-Role Dashboard
**Priority:** Must-Have
**Vendor Dashboard Shows:**
- Bench size
- Available vs Assigned
- Incoming requests
- Utilization %

**Client Dashboard Shows:**
- Active bookings
- Pending requests
- Spend overview

**Dual-Role Users:**
- One-click toggle
- Split dashboard layout

### 2.7 Real-Time Notifications
**Priority:** Must-Have
**Triggers:**
- New booking request
- Booking accepted
- Booking declined
- Status changes

**Display:**
- Toast popup
- Notification bell
- Notification center page

### 2.8 Ratings & Reviews
**Priority:** Nice-to-Have (Phase 2)
- Clients rate contractor after project completion
- Ratings displayed on profile

### 2.9 Payment Integration (Future)
**Priority:** Nice-to-Have (Phase 3)
- Escrow payments
- Commission deduction
- Invoice generation

---

## 3. PAGE STRUCTURE

**Public Pages**
1. Landing Page
2. How It Works
3. Industries
4. Pricing
5. About Us
6. Contact Us
7. Login
8. Sign Up
9. Terms
10. Privacy Policy

**Authenticated Pages (Vendor)**
1. Vendor Dashboard
2. Add/Edit Contractor
3. My Bench
4. Incoming Requests
5. Active Assignments
6. Earnings

**Authenticated Pages (Client)**
1. Client Dashboard
2. Browse Contractors
3. Contractor Profile
4. Booking Form
5. My Requests
6. Active Projects

**Admin Panel**
- User Management
- Contractor Verification
- Booking Oversight
- Analytics Dashboard

**Navigation Flow**
Landing → Sign Up → Role Selection → Onboarding → Dashboard → Browse OR Add Contractor → Booking → Confirmation → Dashboard

---

## 4. USER JOURNEY

**Vendor Journey**
1. Land on homepage
2. Click Sign Up
3. Select Vendor
4. Complete company profile
5. Add first contractor
6. Contractor appears in marketplace
7. Receive booking request
8. Accept or decline
9. Contractor status updates automatically

**Client Journey**
1. Land on homepage
2. Sign up as Client
3. Complete onboarding
4. Click Browse Contractors
5. Apply filters
6. View contractor profile
7. Request booking
8. See pending status
9. Receive confirmation

**Dual-Role Journey**
1. Sign up as Both
2. Complete onboarding
3. View split dashboard
4. Add contractor (Vendor action)
5. Browse contractors (Client action)
6. Switch roles instantly

---

## 5. SUCCESS METRICS (KPIs)

### 5.1 User Acquisition
- Total signups (Vendor / Client / Both)
- Signup conversion rate
- Onboarding completion rate
- Time to first value
**Target:** Month 6: 200+ users

### 5.2 Engagement
- DAU / MAU
- Contractors per vendor (avg 5+)
- Searches per client (10+/month)
- Return visit rate
**Target:** 30% DAU/MAU ratio

### 5.3 Transaction Metrics
- Total booking requests
- Acceptance rate (60%+)
- Time to acceptance (<24h)
- Repeat booking rate (20%+)

### 5.4 Supply & Demand
- Active contractors
- Utilization rate (40–60%)
- Searches with no results
- Idle contractor days

### 5.5 Revenue Indicators
**Gross Booking Value (GBV):** Day Rate × Project Days × Confirmed Bookings
**Target:**
- £50k+ monthly GBV by Month 6
- £500+ average booking value

---

## Final Positioning
**Crewly – Find Your Crew, Instantly.**
A real-time B2B contractor marketplace that reduces idle bench costs, accelerates hiring, and introduces transparency into contractor staffing.