"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifications = exports.proposals = exports.requirements = exports.bookings = exports.contractors = exports.users = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    email: (0, pg_core_1.text)('email').notNull().unique(),
    password: (0, pg_core_1.text)('password').notNull(),
    firstName: (0, pg_core_1.text)('first_name').notNull(),
    lastName: (0, pg_core_1.text)('last_name').notNull(),
    companyName: (0, pg_core_1.text)('company_name').notNull(),
    phone: (0, pg_core_1.text)('phone'),
    industry: (0, pg_core_1.text)('industry'),
    website: (0, pg_core_1.text)('website'),
    location: (0, pg_core_1.text)('location'),
    role: (0, pg_core_1.text)('role').notNull(), // 'vendor', 'client', 'both'
    currency: (0, pg_core_1.text)('currency'), // 'INR', 'USD', 'GBP', etc.
    empanelledClients: (0, pg_core_1.text)('empanelled_clients').array(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    isEmailVerified: (0, pg_core_1.boolean)('is_email_verified').default(false).notNull(),
    onboardingCompleted: (0, pg_core_1.boolean)('onboarding_completed').default(false).notNull(),
    otpCode: (0, pg_core_1.text)('otp_code'),
    otpExpiresAt: (0, pg_core_1.timestamp)('otp_expires_at'),
});
exports.contractors = (0, pg_core_1.pgTable)('contractors', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    vendorId: (0, pg_core_1.integer)('vendor_id').references(() => exports.users.id).notNull(),
    name: (0, pg_core_1.text)('name').notNull(),
    trade: (0, pg_core_1.text)('trade').notNull(),
    primarySkill: (0, pg_core_1.text)('primary_skill'),
    secondarySkills: (0, pg_core_1.text)('secondary_skills').array(),
    experienceYears: (0, pg_core_1.integer)('experience_years').notNull(),
    relevantExperience: (0, pg_core_1.integer)('relevant_experience'),
    location: (0, pg_core_1.text)('location').notNull(),
    locationPreference: (0, pg_core_1.text)('location_preference'), // 'offshore', 'onsite', 'open'
    specificLocations: (0, pg_core_1.text)('specific_locations').array(),
    rateType: (0, pg_core_1.text)('rate_type'), // 'hourly', 'daily', 'monthly'
    rateAmount: (0, pg_core_1.integer)('rate_amount'),
    availabilityType: (0, pg_core_1.text)('availability_type'), // 'immediate', 'scheduled'
    availableFrom: (0, pg_core_1.timestamp)('available_from'),
    resumeUrl: (0, pg_core_1.text)('resume_url'),
    bio: (0, pg_core_1.text)('bio'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    // Legacy fields – kept for backward compatibility
    skills: (0, pg_core_1.text)('skills').array(),
    dayRate: (0, pg_core_1.integer)('day_rate'),
    isAvailable: (0, pg_core_1.boolean)('is_available').default(true),
});
exports.bookings = (0, pg_core_1.pgTable)('bookings', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    clientId: (0, pg_core_1.integer)('client_id').references(() => exports.users.id).notNull(),
    contractorId: (0, pg_core_1.integer)('contractor_id').references(() => exports.contractors.id).notNull(),
    jobTitle: (0, pg_core_1.text)('job_title').notNull(),
    projectScope: (0, pg_core_1.text)('project_scope').notNull(),
    startDate: (0, pg_core_1.timestamp)('start_date').notNull(),
    endDate: (0, pg_core_1.timestamp)('end_date').notNull(),
    status: (0, pg_core_1.text)('status').notNull().default('pending'), // 'pending', 'confirmed', 'declined', 'completed', 'cancelled'
    negotiatedRate: (0, pg_core_1.integer)('negotiated_rate'),
    negotiatedRateType: (0, pg_core_1.text)('negotiated_rate_type'), // 'hourly', 'daily', 'monthly'
    counterOfferRate: (0, pg_core_1.integer)('counter_offer_rate'),
    negotiationNote: (0, pg_core_1.text)('negotiation_note'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
});
exports.requirements = (0, pg_core_1.pgTable)('requirements', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    clientId: (0, pg_core_1.integer)('client_id').references(() => exports.users.id).notNull(),
    title: (0, pg_core_1.text)('title').notNull(),
    description: (0, pg_core_1.text)('description'),
    skillsRequired: (0, pg_core_1.text)('skills_required').array(),
    experienceMin: (0, pg_core_1.integer)('experience_min'),
    experienceMax: (0, pg_core_1.integer)('experience_max'),
    maxBudget: (0, pg_core_1.integer)('max_budget'),
    budgetRateType: (0, pg_core_1.text)('budget_rate_type'), // 'hourly', 'daily', 'monthly'
    workMode: (0, pg_core_1.text)('work_mode'), // 'offshore', 'onsite', 'open'
    targetLocation: (0, pg_core_1.text)('target_location'),
    tenure: (0, pg_core_1.text)('tenure'), // e.g. '3-6 months'
    startDate: (0, pg_core_1.timestamp)('start_date'),
    endDate: (0, pg_core_1.timestamp)('end_date'),
    headcount: (0, pg_core_1.integer)('headcount'),
    visibility: (0, pg_core_1.text)('visibility').default('global'), // 'global', 'anonymous', 'targeted'
    targetedVendorIds: (0, pg_core_1.integer)('targeted_vendor_ids').array(),
    status: (0, pg_core_1.text)('status').notNull().default('open'), // 'open', 'filled'
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
});
exports.proposals = (0, pg_core_1.pgTable)('proposals', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    requirementId: (0, pg_core_1.integer)('requirement_id').references(() => exports.requirements.id).notNull(),
    vendorId: (0, pg_core_1.integer)('vendor_id').references(() => exports.users.id).notNull(),
    contractorId: (0, pg_core_1.integer)('contractor_id').references(() => exports.contractors.id).notNull(),
    proposedRate: (0, pg_core_1.integer)('proposed_rate'),
    proposedRateType: (0, pg_core_1.text)('proposed_rate_type'), // 'hourly', 'daily', 'monthly'
    coverLetter: (0, pg_core_1.text)('cover_letter'),
    status: (0, pg_core_1.text)('status').notNull().default('pending'), // 'pending', 'accepted', 'rejected'
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
});
exports.notifications = (0, pg_core_1.pgTable)('notifications', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    userId: (0, pg_core_1.integer)('user_id').references(() => exports.users.id).notNull(),
    type: (0, pg_core_1.text)('type').notNull(), // 'booking_request', 'booking_accepted', 'booking_declined', 'proposal_received', 'status_change'
    message: (0, pg_core_1.text)('message').notNull(),
    isRead: (0, pg_core_1.boolean)('is_read').default(false).notNull(),
    relatedBookingId: (0, pg_core_1.integer)('related_booking_id').references(() => exports.bookings.id),
    relatedRequirementId: (0, pg_core_1.integer)('related_requirement_id').references(() => exports.requirements.id),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
});
//# sourceMappingURL=schema.js.map