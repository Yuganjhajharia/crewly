import { pgTable, serial, text, timestamp, boolean, integer, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  companyName: text('company_name').notNull(),
  phone: text('phone'),
  industry: text('industry'),
  website: text('website'),
  location: text('location'),
  role: text('role').notNull(), // 'vendor', 'client', 'both'
  currency: text('currency'), // 'INR', 'USD', 'GBP', etc.
  gstNumber: text('gst_number'),
  empanelledClients: text('empanelled_clients').array(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  isEmailVerified: boolean('is_email_verified').default(false).notNull(),
  onboardingCompleted: boolean('onboarding_completed').default(false).notNull(),
  otpCode: text('otp_code'),
  otpExpiresAt: timestamp('otp_expires_at'),
});

export const contractors = pgTable('contractors', {
  id: serial('id').primaryKey(),
  vendorId: integer('vendor_id').references(() => users.id).notNull(),
  name: text('name').notNull(),
  trade: text('trade').notNull(),
  primarySkill: text('primary_skill'),
  secondarySkills: text('secondary_skills').array(),
  experienceYears: integer('experience_years').notNull(),
  relevantExperience: integer('relevant_experience'),
  location: text('location').notNull(),
  locationPreference: text('location_preference'), // 'offshore', 'onsite', 'open'
  specificLocations: text('specific_locations').array(),
  rateType: text('rate_type'), // 'hourly', 'daily', 'monthly'
  rateAmount: integer('rate_amount'),
  hourlyRate: integer('hourly_rate'),
  dailyRate: integer('daily_rate'),
  monthlyRate: integer('monthly_rate'),
  availabilityType: text('availability_type'), // 'immediate', 'scheduled'
  availableFrom: timestamp('available_from'),
  currency: text('currency'), // 'INR', 'USD', 'GBP', etc.
  resumeUrl: text('resume_url'),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  // Legacy fields – kept for backward compatibility
  skills: text('skills').array(),
  dayRate: integer('day_rate'),
  isAvailable: boolean('is_available').default(true),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').references(() => users.id).notNull(),
  contractorId: integer('contractor_id').references(() => contractors.id).notNull(),
  jobTitle: text('job_title').notNull(),
  projectScope: text('project_scope').notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  status: text('status').notNull().default('pending'), // 'pending', 'confirmed', 'declined', 'completed', 'cancelled'
  negotiatedRate: integer('negotiated_rate'),
  negotiatedRateType: text('negotiated_rate_type'), // 'hourly', 'daily', 'monthly'
  counterOfferRate: integer('counter_offer_rate'),
  negotiationNote: text('negotiation_note'),
  requestedEndDate: timestamp('requested_end_date'),
  extensionNotes: text('extension_notes'),
  extensionStatus: text('extension_status').default('none'), // 'none', 'pending', 'approved', 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const requirements = pgTable('requirements', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').references(() => users.id).notNull(),
  title: text('title').notNull(),
  description: text('description'),
  skillsRequired: text('skills_required').array(),
  experienceMin: integer('experience_min'),
  experienceMax: integer('experience_max'),
  maxBudget: integer('max_budget'),
  budgetRateType: text('budget_rate_type'), // 'hourly', 'daily', 'monthly'
  workMode: text('work_mode'), // 'offshore', 'onsite', 'open'
  targetLocation: text('target_location'),
  tenure: text('tenure'), // e.g. '3-6 months'
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  headcount: integer('headcount'),
  visibility: text('visibility').default('global'), // 'global', 'anonymous', 'targeted'
  targetedVendorIds: integer('targeted_vendor_ids').array(),
  status: text('status').notNull().default('open'), // 'open', 'filled'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const proposals = pgTable('proposals', {
  id: serial('id').primaryKey(),
  requirementId: integer('requirement_id').references(() => requirements.id).notNull(),
  vendorId: integer('vendor_id').references(() => users.id).notNull(),
  contractorId: integer('contractor_id').references(() => contractors.id).notNull(),
  proposedRate: integer('proposed_rate'),
  proposedRateType: text('proposed_rate_type'), // 'hourly', 'daily', 'monthly'
  coverLetter: text('cover_letter'),
  status: text('status').notNull().default('pending'), // 'pending', 'accepted', 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const connections = pgTable('connections', {
  id: serial('id').primaryKey(),
  vendorId: integer('vendor_id').references(() => users.id).notNull(),
  clientId: integer('client_id').references(() => users.id).notNull(),
  initiatedBy: text('initiated_by').notNull(), // 'vendor' | 'client'
  status: text('status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(), // 'booking_request', 'booking_accepted', 'booking_declined', 'proposal_received', 'status_change', 'requirement_posted', 'connection_request', 'connection_approved', 'connection_rejected'
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  relatedBookingId: integer('related_booking_id').references(() => bookings.id),
  relatedRequirementId: integer('related_requirement_id').references(() => requirements.id),
  relatedConnectionId: integer('related_connection_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
