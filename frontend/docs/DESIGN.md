# CREWLY DESIGN DOCUMENT

## 1. BRAND IDENTITY

### 1.1 Brand Name
Crewly

### 1.2 Tagline
“Find Your Crew, Instantly.”

### 1.3 Brand Personality
- **Professional:** Trustworthy, reliable, B2B-focused.
- **Modern:** Clean, fast, digital-first.
- **Efficient:** No-nonsense, transparent, action-oriented.
- **Accessible:** Easy to use for both tech-savvy and traditional industries.

### 1.4 Color Palette
**Primary Colors**
- **Brand Blue:** `#0F172A` (Slate 900) - Used for primary text, headers, and strong brand elements.
- **Action Blue:** `#2563EB` (Blue 600) - Used for primary buttons, links, and active states.

**Secondary Colors**
- **Success Green:** `#16A34A` (Green 600) - Used for "Available" status, success messages, and confirmations.
- **Warning Orange:** `#F59E0B` (Amber 500) - Used for "Pending" status, warnings, and alerts.
- **Danger Red:** `#DC2626` (Red 600) - Used for "Unavailable/On Assignment" status, errors, and destructive actions.

**Neutral Colors**
- **Background:** `#F8FAFC` (Slate 50) - Main app background.
- **Surface:** `#FFFFFF` (White) - Cards, modals, and dropdowns.
- **Border:** `#E2E8F0` (Slate 200) - Dividers and input borders.
- **Muted Text:** `#64748B` (Slate 500) - Secondary text, placeholders, and disabled states.

### 1.5 Typography
**Primary Font:** Inter (or similar clean sans-serif like Roboto or system-ui)
- **Headings:** Bold (700) or Semi-Bold (600), tight tracking.
- **Body:** Regular (400), readable line height (1.5).
- **Small Text:** Medium (500), slightly increased tracking for legibility.

---

## 2. UI COMPONENTS & PATTERNS

### 2.1 Buttons
- **Primary:** Solid Action Blue background, white text, rounded corners (e.g., `rounded-md`). Hover: Darker blue.
- **Secondary:** Outline Action Blue or solid Slate 100 background, Action Blue or Slate 900 text. Hover: Light gray background.
- **Destructive:** Solid Danger Red background, white text. Hover: Darker red.
- **Ghost:** Transparent background, Action Blue or Slate 600 text. Hover: Light gray background.

### 2.2 Cards
- **Style:** White background, subtle shadow (`shadow-sm`), rounded corners (`rounded-lg`), 1px border (`border-slate-200`).
- **Usage:** Contractor profiles, dashboard widgets, pricing tiers.

### 2.3 Forms & Inputs
- **Style:** White background, 1px border (`border-slate-300`), rounded corners (`rounded-md`), clear focus state (e.g., `ring-2 ring-blue-500`).
- **Labels:** Slate 700, Medium weight, small text above the input.
- **Placeholders:** Slate 400.

### 2.4 Status Badges
- **Available:** Green background (`bg-green-100`), Green text (`text-green-800`), small dot indicator.
- **On Assignment:** Red background (`bg-red-100`), Red text (`text-red-800`), small dot indicator.
- **Pending:** Orange background (`bg-orange-100`), Orange text (`text-orange-800`), small dot indicator.

### 2.5 Navigation
- **Top Navbar:** White background, bottom border, logo on left, main links center, user profile/actions on right. Sticky on scroll.
- **Sidebar (Dashboard):** Slate 50 or White background, right border, active state highlighted with Action Blue background or text.

---

## 3. KEY SCREENS & LAYOUTS

### 3.1 Landing Page
- **Hero Section:** Strong headline ("Find Your Crew, Instantly"), subheadline explaining the value prop, primary CTA ("Browse Contractors"), secondary CTA ("List Your Bench"). Clean background or subtle abstract pattern.
- **How It Works:** 3-step process with simple icons (e.g., Search -> Book -> Work).
- **Features:** Grid layout highlighting key benefits (Real-time availability, Transparent pricing, etc.).
- **Testimonials/Trust:** Logos of industries served or placeholder reviews.
- **Footer:** Standard links (About, Contact, Terms, Privacy).

### 3.2 Authentication (Login/Signup)
- **Layout:** Split screen (left side branding/image, right side form) or centered card on a light background.
- **Signup Flow:** Clear role selection (Vendor, Client, Both) as large clickable cards before the main form.

### 3.3 Contractor Browse (Marketplace)
- **Layout:** Left sidebar for filters (Trade, Rate, Location), right main area for results.
- **Contractor Card:**
  - Photo/Avatar (placeholder)
  - Name & Trade
  - Status Badge (Available/On Assignment)
  - Day Rate (prominent)
  - Location
  - Key Skills (tags)
  - "View Profile" or "Request to Book" button.

### 3.4 Contractor Profile (Detail View)
- **Layout:** Two-column or clean single-column.
- **Header:** Name, Trade, Status, Rate, Location.
- **Body:** Bio, detailed skills, experience history, certifications.
- **Action:** Sticky "Request to Book" button or sidebar booking widget.

### 3.5 Dashboard (Vendor/Client/Dual)
- **Overview:** Key metrics at the top (Total Contractors, Active Bookings, Utilization Rate).
- **Recent Activity:** List of recent requests or status changes.
- **Navigation:** Easy access to "My Bench", "Incoming Requests", "Active Projects".
- **Dual-Role:** Clear toggle switch in the header or sidebar to switch between "Hiring" and "Listing" views.

### 3.6 Booking Flow
- **Modal or Dedicated Page:** Clean form focusing on project details (Dates, Scope, Location).
- **Summary:** Clear display of the contractor being booked and the estimated total cost based on day rate and dates.

---

## 4. RESPONSIVE DESIGN STRATEGY

- **Mobile-First Approach:** Ensure all core flows (browsing, booking, status toggling) work seamlessly on small screens.
- **Breakpoints:** Standard Tailwind breakpoints (sm: 640px, md: 768px, lg: 1024px, xl: 1280px).
- **Adaptations:**
  - Filters move to a slide-out drawer on mobile.
  - Tables convert to stacked cards on mobile.
  - Navigation collapses into a hamburger menu.

---

## 5. ACCESSIBILITY (A11y)

- **Contrast:** Ensure all text meets WCAG AA contrast ratios (especially muted text and badges).
- **Focus States:** Clear visible focus rings on all interactive elements for keyboard navigation.
- **ARIA Labels:** Use appropriate ARIA attributes for screen readers, especially on custom components like toggles and modals.
- **Semantic HTML:** Use proper heading hierarchy (H1, H2, H3) and semantic tags (nav, main, section, article).