import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { contractors, users } from '../../db/schema';
import { eq, and, ilike, inArray, gte, lte, or, sql } from 'drizzle-orm';
import { postToLinkedIn } from '../../services/linkedinService';

export const contractorsRouter = router({
  getAll: publicProcedure
    .input(z.object({
      // Optional filters for the list/table view
      skill: z.string().optional(),
      locationPreference: z.string().optional(), // 'offshore', 'onsite', 'open'
      minExperience: z.number().optional(),
      maxExperience: z.number().optional(),
      minRate: z.number().optional(),
      maxRate: z.number().optional(),
      rateType: z.string().optional(), // 'hourly', 'daily', 'monthly'
      availableOnly: z.boolean().optional(),
      vendorLocation: z.string().optional(), // Filter by vendor's base location
    }).optional())
    .query(async ({ input }) => {
      const filters = input || {};

      // Build the query with joins to get vendor info
      let query = db
        .select({
          id: contractors.id,
          vendorId: contractors.vendorId,
          name: contractors.name,
          trade: contractors.trade,
          primarySkill: contractors.primarySkill,
          secondarySkills: contractors.secondarySkills,
          experienceYears: contractors.experienceYears,
          relevantExperience: contractors.relevantExperience,
          location: contractors.location,
          locationPreference: contractors.locationPreference,
          specificLocations: contractors.specificLocations,
          rateType: contractors.rateType,
          rateAmount: contractors.rateAmount,
          hourlyRate: contractors.hourlyRate,
          dailyRate: contractors.dailyRate,
          monthlyRate: contractors.monthlyRate,
          availabilityType: contractors.availabilityType,
          availableFrom: contractors.availableFrom,
          bio: contractors.bio,
          resumeUrl: contractors.resumeUrl,
          createdAt: contractors.createdAt,
          // Legacy fields for backward compat
          skills: contractors.skills,
          dayRate: contractors.dayRate,
          isAvailable: contractors.isAvailable,
          // Vendor info
          vendorCompany: users.companyName,
          vendorLocation: users.location,
          vendorCurrency: users.currency,
        })
        .from(contractors)
        .leftJoin(users, eq(contractors.vendorId, users.id));

      // Apply filters dynamically
      const conditions = [];

      if (filters.skill) {
        conditions.push(
          or(
            ilike(contractors.primarySkill, `%${filters.skill}%`),
            ilike(contractors.trade, `%${filters.skill}%`)
          )
        );
      }

      if (filters.locationPreference) {
        conditions.push(eq(contractors.locationPreference, filters.locationPreference));
      }

      if (filters.minExperience !== undefined) {
        conditions.push(gte(contractors.experienceYears, filters.minExperience));
      }

      if (filters.maxExperience !== undefined) {
        conditions.push(lte(contractors.experienceYears, filters.maxExperience));
      }

      if (filters.minRate !== undefined) {
        conditions.push(gte(contractors.rateAmount, filters.minRate));
      }

      if (filters.maxRate !== undefined) {
        conditions.push(lte(contractors.rateAmount, filters.maxRate));
      }

      if (filters.rateType) {
        conditions.push(eq(contractors.rateType, filters.rateType));
      }

      if (filters.availableOnly) {
        conditions.push(eq(contractors.availabilityType, 'immediate'));
      }

      if (filters.vendorLocation) {
        conditions.push(
          or(
            ilike(users.location, `%${filters.vendorLocation}%`),
            sql`array_to_string(${contractors.specificLocations}, ', ') ILIKE ${'%' + filters.vendorLocation + '%'}`
          )
        );
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }

      return await query;
    }),

  getMine: protectedProcedure.query(async ({ ctx }) => {
    return await db
      .select()
      .from(contractors)
      .where(eq(contractors.vendorId, ctx.user.userId));
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const result = await db
        .select({
          id: contractors.id,
          vendorId: contractors.vendorId,
          name: contractors.name,
          trade: contractors.trade,
          primarySkill: contractors.primarySkill,
          secondarySkills: contractors.secondarySkills,
          experienceYears: contractors.experienceYears,
          relevantExperience: contractors.relevantExperience,
          location: contractors.location,
          locationPreference: contractors.locationPreference,
          specificLocations: contractors.specificLocations,
          rateType: contractors.rateType,
          rateAmount: contractors.rateAmount,
          hourlyRate: contractors.hourlyRate,
          dailyRate: contractors.dailyRate,
          monthlyRate: contractors.monthlyRate,
          availabilityType: contractors.availabilityType,
          availableFrom: contractors.availableFrom,
          bio: contractors.bio,
          resumeUrl: contractors.resumeUrl,
          createdAt: contractors.createdAt,
          skills: contractors.skills,
          dayRate: contractors.dayRate,
          isAvailable: contractors.isAvailable,
          vendorCompany: users.companyName,
          vendorLocation: users.location,
          vendorCurrency: users.currency,
        })
        .from(contractors)
        .leftJoin(users, eq(contractors.vendorId, users.id))
        .where(eq(contractors.id, input.id));
      return result[0] || null;
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1, 'Name is required').max(100),
      trade: z.string().min(1, 'Trade is required').max(100),
      primarySkill: z.string().min(1, 'Primary skill is required').max(100),
      secondarySkills: z.array(z.string()).optional(),
      experienceYears: z.number().min(0).max(60, 'Experience cannot exceed 60 years'),
      relevantExperience: z.number().min(0).max(60).optional(),
      location: z.string().min(1, 'Location is required').max(200),
      locationPreference: z.enum(['offshore', 'onsite', 'both(offshore/onsite)']).default('both(offshore/onsite)'),
      specificLocations: z.array(z.string().max(200)).max(20).optional(),
      rateType: z.enum(['hourly', 'daily', 'monthly']).default('daily'),
      rateAmount: z.number().min(1, 'Rate amount is required').max(10000000, 'Rate too high'),
      hourlyRate: z.number().optional(),
      dailyRate: z.number().optional(),
      monthlyRate: z.number().optional(),
      availabilityType: z.enum(['immediate', 'scheduled']).default('immediate'),
      availableFrom: z.string().optional(), // ISO date string
      currency: z.string().optional(),
      bio: z.string().min(1, 'Bio is required').max(5000),
      resumeUrl: z.string().min(1, 'Resume is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      

      const [newContractor] = await db.insert(contractors).values({
        vendorId: ctx.user.userId,
        name: input.name,
        trade: input.trade,
        primarySkill: input.primarySkill,
        secondarySkills: input.secondarySkills || [],
        experienceYears: input.experienceYears,
        relevantExperience: input.relevantExperience || input.experienceYears,
        location: input.location,
        locationPreference: input.locationPreference,
        specificLocations: input.specificLocations || [],
        rateType: input.rateType,
        rateAmount: input.rateAmount,
        hourlyRate: input.hourlyRate,
        dailyRate: input.dailyRate,
        monthlyRate: input.monthlyRate,
        availabilityType: input.availabilityType,
        availableFrom: input.availableFrom ? new Date(input.availableFrom) : null,
        currency: input.currency || null,
        bio: input.bio || '',
        resumeUrl: input.resumeUrl || null,
        // Legacy fields - populate for backward compat
        skills: [input.primarySkill, ...(input.secondarySkills || [])],
        dayRate: input.rateType === 'daily' ? input.rateAmount : null,
        isAvailable: input.availabilityType === 'immediate',
      }).returning();

      const skills = [input.primarySkill, ...(input.secondarySkills || [])].join(', ');
      const workMode = input.locationPreference === 'offshore' ? 'Offshore'
        : input.locationPreference === 'onsite' ? 'Onsite'
        : 'Offshore / Onsite';
      const currency = input.currency || 'INR';
      void postToLinkedIn(
        `🚀 New Contractor Available on Crewlyy!\n` +
        `👤 Role: ${input.trade}\n` +
        `📍 Location: ${input.location}\n` +
        `💼 Skills: ${skills}\n` +
        `💰 Rate: ${input.rateAmount} ${currency}/${input.rateType}\n` +
        `🌐 Work Mode: ${workMode}\n` +
        `🔗 www.crewlyy.com/browse\n` +
        `#Staffing #Contractors #Crewlyy`
      );

      return newContractor;
    }),

  // Bulk import multiple contractors at once (CSV template import)
  bulkCreate: protectedProcedure
    .input(z.object({
      contractors: z.array(z.object({
        name: z.string().min(1),
        trade: z.string().min(1),
        primarySkill: z.string().min(1),
        secondarySkills: z.array(z.string()).optional(),
        experienceYears: z.number().min(0).max(60),
        relevantExperience: z.number().min(0).max(60).optional(),
        location: z.string().min(1).max(200),
        locationPreference: z.enum(['offshore', 'onsite', 'both(offshore/onsite)']).optional(),
        specificLocations: z.array(z.string().max(200)).max(20).optional(),
        rateType: z.enum(['hourly', 'daily', 'monthly']).optional(),
        rateAmount: z.number().min(1).max(10000000),
        availabilityType: z.enum(['immediate', 'scheduled']).optional(),
        availableFrom: z.string().optional(),
        bio: z.string().max(5000).optional(),
        resumeUrl: z.string().min(1, 'Resume URL is required for bulk import'),
      })).min(1, 'At least one contractor required').max(500, 'Maximum 500 contractors per import'),
    }))
    .mutation(async ({ ctx, input }) => {
      

      const values = input.contractors.map((c) => ({
        vendorId: ctx.user.userId,
        name: c.name,
        trade: c.trade,
        primarySkill: c.primarySkill,
        secondarySkills: c.secondarySkills || [],
        experienceYears: c.experienceYears,
        relevantExperience: c.relevantExperience || c.experienceYears,
        location: c.location,
        locationPreference: c.locationPreference || 'both(offshore/onsite)',
        specificLocations: c.specificLocations || [],
        rateType: c.rateType || 'daily',
        rateAmount: c.rateAmount,
        availabilityType: c.availabilityType || 'immediate',
        availableFrom: c.availableFrom ? new Date(c.availableFrom) : null,
        bio: c.bio || '',
        resumeUrl: c.resumeUrl,
        // Legacy backward compat
        skills: [c.primarySkill, ...(c.secondarySkills || [])],
        dayRate: (c.rateType || 'daily') === 'daily' ? c.rateAmount : null,
        isAvailable: (c.availabilityType || 'immediate') === 'immediate',
      }));

      const created = await db.insert(contractors).values(values).returning();
      return { count: created.length, contractors: created };
    }),

  // Export all my contractors as a flat structure (for CSV download on frontend)
  exportMine: protectedProcedure.query(async ({ ctx }) => {
    const myContractors = await db
      .select()
      .from(contractors)
      .where(eq(contractors.vendorId, ctx.user.userId));

    return myContractors.map((c) => ({
      name: c.name,
      trade: c.trade,
      primarySkill: c.primarySkill || c.trade,
      secondarySkills: (c.secondarySkills || c.skills || []).join(', '),
      totalExperience: c.experienceYears,
      relevantExperience: c.relevantExperience || c.experienceYears,
      location: c.location,
      locationPreference: c.locationPreference || 'both(offshore/onsite)',
      specificLocations: (c.specificLocations || []).join(', '),
      rateType: c.rateType || 'daily',
      rateAmount: c.rateAmount || c.dayRate || 0,
      availabilityType: c.availabilityType || 'immediate',
      availableFrom: c.availableFrom ? c.availableFrom.toISOString().split('T')[0] : '',
      bio: c.bio || '',
    }));
  }),

  updateAvailability: protectedProcedure
    .input(z.object({
      contractorId: z.number(),
      availabilityType: z.enum(['immediate', 'scheduled']),
      availableFrom: z.string().optional(), // ISO date string, required if scheduled
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const [contractor] = await db
        .select()
        .from(contractors)
        .where(
          and(
            eq(contractors.id, input.contractorId),
            eq(contractors.vendorId, ctx.user.userId)
          )
        );

      if (!contractor) {
        throw new Error('Contractor not found or you do not own this contractor');
      }

      const [updated] = await db
        .update(contractors)
        .set({
          availabilityType: input.availabilityType,
          availableFrom: input.availabilityType === 'scheduled' && input.availableFrom
            ? new Date(input.availableFrom)
            : null,
          // Keep legacy field in sync
          isAvailable: input.availabilityType === 'immediate',
        })
        .where(eq(contractors.id, input.contractorId))
        .returning();

      return updated;
    }),

  // Full update for a contractor (edit all fields)
  update: protectedProcedure
    .input(z.object({
      contractorId: z.number(),
      name: z.string().min(1).optional(),
      trade: z.string().min(1).optional(),
      primarySkill: z.string().min(1).optional(),
      secondarySkills: z.array(z.string()).optional(),
      experienceYears: z.number().min(0).optional(),
      relevantExperience: z.number().min(0).optional(),
      location: z.string().min(1).optional(),
      locationPreference: z.enum(['offshore', 'onsite', 'both(offshore/onsite)']).optional(),
      specificLocations: z.array(z.string()).optional(),
      rateType: z.enum(['hourly', 'daily', 'monthly']).optional(),
      rateAmount: z.number().min(1).optional(),
      hourlyRate: z.number().optional(),
      dailyRate: z.number().optional(),
      monthlyRate: z.number().optional(),
      availabilityType: z.enum(['immediate', 'scheduled']).optional(),
      availableFrom: z.string().optional(),
      bio: z.string().optional(),
      resumeUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { contractorId, ...updateData } = input;

      // Verify ownership
      const [contractor] = await db
        .select()
        .from(contractors)
        .where(
          and(
            eq(contractors.id, contractorId),
            eq(contractors.vendorId, ctx.user.userId)
          )
        );

      if (!contractor) {
        throw new Error('Contractor not found or you do not own this contractor');
      }

      const setValues: Record<string, any> = {};

      if (updateData.name !== undefined) setValues.name = updateData.name;
      if (updateData.trade !== undefined) setValues.trade = updateData.trade;
      if (updateData.primarySkill !== undefined) setValues.primarySkill = updateData.primarySkill;
      if (updateData.secondarySkills !== undefined) setValues.secondarySkills = updateData.secondarySkills;
      if (updateData.experienceYears !== undefined) setValues.experienceYears = updateData.experienceYears;
      if (updateData.relevantExperience !== undefined) setValues.relevantExperience = updateData.relevantExperience;
      if (updateData.location !== undefined) setValues.location = updateData.location;
      if (updateData.locationPreference !== undefined) setValues.locationPreference = updateData.locationPreference;
      if (updateData.specificLocations !== undefined) setValues.specificLocations = updateData.specificLocations;
      if (updateData.rateType !== undefined) setValues.rateType = updateData.rateType;
      if (updateData.rateAmount !== undefined) setValues.rateAmount = updateData.rateAmount;
      if (updateData.hourlyRate !== undefined) setValues.hourlyRate = updateData.hourlyRate;
      if (updateData.dailyRate !== undefined) setValues.dailyRate = updateData.dailyRate;
      if (updateData.monthlyRate !== undefined) setValues.monthlyRate = updateData.monthlyRate;
      if (updateData.availabilityType !== undefined) {
        setValues.availabilityType = updateData.availabilityType;
        setValues.isAvailable = updateData.availabilityType === 'immediate';
      }
      if (updateData.availableFrom !== undefined) {
        setValues.availableFrom = updateData.availableFrom ? new Date(updateData.availableFrom) : null;
      }
      if (updateData.bio !== undefined) setValues.bio = updateData.bio;
      if (updateData.resumeUrl !== undefined) setValues.resumeUrl = updateData.resumeUrl;

      // Keep legacy fields in sync
      if (setValues.primarySkill || setValues.secondarySkills) {
        setValues.skills = [
          setValues.primarySkill || contractor.primarySkill || contractor.trade,
          ...(setValues.secondarySkills || contractor.secondarySkills || []),
        ];
      }
      if (setValues.rateAmount && (setValues.rateType || contractor.rateType) === 'daily') {
        setValues.dayRate = setValues.rateAmount;
      }

      if (Object.keys(setValues).length === 0) {
        throw new Error('No fields to update');
      }

      const [updated] = await db
        .update(contractors)
        .set(setValues)
        .where(eq(contractors.id, contractorId))
        .returning();

      return updated;
    }),

  getDistinctTrades: publicProcedure
    .query(async () => {
      const records = await db
        .selectDistinct({ trade: contractors.trade })
        .from(contractors)
        .where(eq(contractors.isAvailable, true));
      return records.map(r => r.trade).filter(Boolean);
    }),
});
