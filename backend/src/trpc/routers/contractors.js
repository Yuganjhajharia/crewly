"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contractorsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
exports.contractorsRouter = (0, trpc_1.router)({
    getAll: trpc_1.publicProcedure
        .input(zod_1.z.object({
        // Optional filters for the list/table view
        skill: zod_1.z.string().optional(),
        locationPreference: zod_1.z.string().optional(), // 'offshore', 'onsite', 'open'
        minExperience: zod_1.z.number().optional(),
        maxExperience: zod_1.z.number().optional(),
        minRate: zod_1.z.number().optional(),
        maxRate: zod_1.z.number().optional(),
        rateType: zod_1.z.string().optional(), // 'hourly', 'daily', 'monthly'
        availableOnly: zod_1.z.boolean().optional(),
        vendorLocation: zod_1.z.string().optional(), // Filter by vendor's base location
    }).optional())
        .query(async ({ input }) => {
        const filters = input || {};
        // Build the query with joins to get vendor info
        let query = db_1.db
            .select({
            id: schema_1.contractors.id,
            vendorId: schema_1.contractors.vendorId,
            name: schema_1.contractors.name,
            trade: schema_1.contractors.trade,
            primarySkill: schema_1.contractors.primarySkill,
            secondarySkills: schema_1.contractors.secondarySkills,
            experienceYears: schema_1.contractors.experienceYears,
            relevantExperience: schema_1.contractors.relevantExperience,
            location: schema_1.contractors.location,
            locationPreference: schema_1.contractors.locationPreference,
            specificLocations: schema_1.contractors.specificLocations,
            rateType: schema_1.contractors.rateType,
            rateAmount: schema_1.contractors.rateAmount,
            availabilityType: schema_1.contractors.availabilityType,
            availableFrom: schema_1.contractors.availableFrom,
            bio: schema_1.contractors.bio,
            resumeUrl: schema_1.contractors.resumeUrl,
            createdAt: schema_1.contractors.createdAt,
            // Legacy fields for backward compat
            skills: schema_1.contractors.skills,
            dayRate: schema_1.contractors.dayRate,
            isAvailable: schema_1.contractors.isAvailable,
            // Vendor info
            vendorCompany: schema_1.users.companyName,
            vendorLocation: schema_1.users.location,
            vendorCurrency: schema_1.users.currency,
        })
            .from(schema_1.contractors)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, schema_1.users.id));
        // Apply filters dynamically
        const conditions = [];
        if (filters.skill) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.contractors.primarySkill, `%${filters.skill}%`), (0, drizzle_orm_1.ilike)(schema_1.contractors.trade, `%${filters.skill}%`)));
        }
        if (filters.locationPreference) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.contractors.locationPreference, filters.locationPreference));
        }
        if (filters.minExperience !== undefined) {
            conditions.push((0, drizzle_orm_1.gte)(schema_1.contractors.experienceYears, filters.minExperience));
        }
        if (filters.maxExperience !== undefined) {
            conditions.push((0, drizzle_orm_1.lte)(schema_1.contractors.experienceYears, filters.maxExperience));
        }
        if (filters.minRate !== undefined) {
            conditions.push((0, drizzle_orm_1.gte)(schema_1.contractors.rateAmount, filters.minRate));
        }
        if (filters.maxRate !== undefined) {
            conditions.push((0, drizzle_orm_1.lte)(schema_1.contractors.rateAmount, filters.maxRate));
        }
        if (filters.rateType) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.contractors.rateType, filters.rateType));
        }
        if (filters.availableOnly) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.contractors.availabilityType, 'immediate'));
        }
        if (filters.vendorLocation) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.users.location, `%${filters.vendorLocation}%`), (0, drizzle_orm_1.sql) `array_to_string(${schema_1.contractors.specificLocations}, ', ') ILIKE ${'%' + filters.vendorLocation + '%'}`));
        }
        if (conditions.length > 0) {
            query = query.where((0, drizzle_orm_1.and)(...conditions));
        }
        return await query;
    }),
    getMine: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        return await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, ctx.user.userId));
    }),
    getById: trpc_1.publicProcedure
        .input(zod_1.z.object({ id: zod_1.z.number() }))
        .query(async ({ input }) => {
        const result = await db_1.db
            .select({
            id: schema_1.contractors.id,
            vendorId: schema_1.contractors.vendorId,
            name: schema_1.contractors.name,
            trade: schema_1.contractors.trade,
            primarySkill: schema_1.contractors.primarySkill,
            secondarySkills: schema_1.contractors.secondarySkills,
            experienceYears: schema_1.contractors.experienceYears,
            relevantExperience: schema_1.contractors.relevantExperience,
            location: schema_1.contractors.location,
            locationPreference: schema_1.contractors.locationPreference,
            specificLocations: schema_1.contractors.specificLocations,
            rateType: schema_1.contractors.rateType,
            rateAmount: schema_1.contractors.rateAmount,
            availabilityType: schema_1.contractors.availabilityType,
            availableFrom: schema_1.contractors.availableFrom,
            bio: schema_1.contractors.bio,
            resumeUrl: schema_1.contractors.resumeUrl,
            createdAt: schema_1.contractors.createdAt,
            skills: schema_1.contractors.skills,
            dayRate: schema_1.contractors.dayRate,
            isAvailable: schema_1.contractors.isAvailable,
            vendorCompany: schema_1.users.companyName,
            vendorLocation: schema_1.users.location,
            vendorCurrency: schema_1.users.currency,
        })
            .from(schema_1.contractors)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, schema_1.users.id))
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, input.id));
        return result[0] || null;
    }),
    create: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        name: zod_1.z.string().min(1, 'Name is required'),
        trade: zod_1.z.string().min(1, 'Trade is required'),
        primarySkill: zod_1.z.string().min(1, 'Primary skill is required'),
        secondarySkills: zod_1.z.array(zod_1.z.string()).optional(),
        experienceYears: zod_1.z.number().min(0),
        relevantExperience: zod_1.z.number().min(0).optional(),
        location: zod_1.z.string().min(1, 'Location is required'),
        locationPreference: zod_1.z.enum(['offshore', 'onsite', 'open']).default('open'),
        specificLocations: zod_1.z.array(zod_1.z.string()).optional(),
        rateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).default('daily'),
        rateAmount: zod_1.z.number().min(1, 'Rate amount is required'),
        availabilityType: zod_1.z.enum(['immediate', 'scheduled']).default('immediate'),
        availableFrom: zod_1.z.string().optional(), // ISO date string
        bio: zod_1.z.string().optional(),
        resumeUrl: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const [newContractor] = await db_1.db.insert(schema_1.contractors).values({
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
            availabilityType: input.availabilityType,
            availableFrom: input.availableFrom ? new Date(input.availableFrom) : null,
            bio: input.bio || '',
            resumeUrl: input.resumeUrl || null,
            // Legacy fields - populate for backward compat
            skills: [input.primarySkill, ...(input.secondarySkills || [])],
            dayRate: input.rateType === 'daily' ? input.rateAmount : null,
            isAvailable: input.availabilityType === 'immediate',
        }).returning();
        return newContractor;
    }),
    // Bulk import multiple contractors at once (CSV template import)
    bulkCreate: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        contractors: zod_1.z.array(zod_1.z.object({
            name: zod_1.z.string().min(1),
            trade: zod_1.z.string().min(1),
            primarySkill: zod_1.z.string().min(1),
            secondarySkills: zod_1.z.array(zod_1.z.string()).optional(),
            experienceYears: zod_1.z.number().min(0),
            relevantExperience: zod_1.z.number().min(0).optional(),
            location: zod_1.z.string().min(1),
            locationPreference: zod_1.z.enum(['offshore', 'onsite', 'open']).optional(),
            specificLocations: zod_1.z.array(zod_1.z.string()).optional(),
            rateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).optional(),
            rateAmount: zod_1.z.number().min(1),
            availabilityType: zod_1.z.enum(['immediate', 'scheduled']).optional(),
            availableFrom: zod_1.z.string().optional(),
            bio: zod_1.z.string().optional(),
        })).min(1, 'At least one contractor required'),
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
            locationPreference: c.locationPreference || 'open',
            specificLocations: c.specificLocations || [],
            rateType: c.rateType || 'daily',
            rateAmount: c.rateAmount,
            availabilityType: c.availabilityType || 'immediate',
            availableFrom: c.availableFrom ? new Date(c.availableFrom) : null,
            bio: c.bio || '',
            // Legacy backward compat
            skills: [c.primarySkill, ...(c.secondarySkills || [])],
            dayRate: (c.rateType || 'daily') === 'daily' ? c.rateAmount : null,
            isAvailable: (c.availabilityType || 'immediate') === 'immediate',
        }));
        const created = await db_1.db.insert(schema_1.contractors).values(values).returning();
        return { count: created.length, contractors: created };
    }),
    // Export all my contractors as a flat structure (for CSV download on frontend)
    exportMine: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const myContractors = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, ctx.user.userId));
        return myContractors.map((c) => ({
            name: c.name,
            trade: c.trade,
            primarySkill: c.primarySkill || c.trade,
            secondarySkills: (c.secondarySkills || c.skills || []).join(', '),
            totalExperience: c.experienceYears,
            relevantExperience: c.relevantExperience || c.experienceYears,
            location: c.location,
            locationPreference: c.locationPreference || 'open',
            specificLocations: (c.specificLocations || []).join(', '),
            rateType: c.rateType || 'daily',
            rateAmount: c.rateAmount || c.dayRate || 0,
            availabilityType: c.availabilityType || 'immediate',
            availableFrom: c.availableFrom ? c.availableFrom.toISOString().split('T')[0] : '',
            bio: c.bio || '',
        }));
    }),
    updateAvailability: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        contractorId: zod_1.z.number(),
        availabilityType: zod_1.z.enum(['immediate', 'scheduled']),
        availableFrom: zod_1.z.string().optional(), // ISO date string, required if scheduled
    }))
        .mutation(async ({ ctx, input }) => {
        // Verify ownership
        const [contractor] = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.contractors.id, input.contractorId), (0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, ctx.user.userId)));
        if (!contractor) {
            throw new Error('Contractor not found or you do not own this contractor');
        }
        const [updated] = await db_1.db
            .update(schema_1.contractors)
            .set({
            availabilityType: input.availabilityType,
            availableFrom: input.availabilityType === 'scheduled' && input.availableFrom
                ? new Date(input.availableFrom)
                : null,
            // Keep legacy field in sync
            isAvailable: input.availabilityType === 'immediate',
        })
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, input.contractorId))
            .returning();
        return updated;
    }),
    // Full update for a contractor (edit all fields)
    update: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        contractorId: zod_1.z.number(),
        name: zod_1.z.string().min(1).optional(),
        trade: zod_1.z.string().min(1).optional(),
        primarySkill: zod_1.z.string().min(1).optional(),
        secondarySkills: zod_1.z.array(zod_1.z.string()).optional(),
        experienceYears: zod_1.z.number().min(0).optional(),
        relevantExperience: zod_1.z.number().min(0).optional(),
        location: zod_1.z.string().min(1).optional(),
        locationPreference: zod_1.z.enum(['offshore', 'onsite', 'open']).optional(),
        specificLocations: zod_1.z.array(zod_1.z.string()).optional(),
        rateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).optional(),
        rateAmount: zod_1.z.number().min(1).optional(),
        availabilityType: zod_1.z.enum(['immediate', 'scheduled']).optional(),
        availableFrom: zod_1.z.string().optional(),
        bio: zod_1.z.string().optional(),
        resumeUrl: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const { contractorId, ...updateData } = input;
        // Verify ownership
        const [contractor] = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.contractors.id, contractorId), (0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, ctx.user.userId)));
        if (!contractor) {
            throw new Error('Contractor not found or you do not own this contractor');
        }
        const setValues = {};
        if (updateData.name !== undefined)
            setValues.name = updateData.name;
        if (updateData.trade !== undefined)
            setValues.trade = updateData.trade;
        if (updateData.primarySkill !== undefined)
            setValues.primarySkill = updateData.primarySkill;
        if (updateData.secondarySkills !== undefined)
            setValues.secondarySkills = updateData.secondarySkills;
        if (updateData.experienceYears !== undefined)
            setValues.experienceYears = updateData.experienceYears;
        if (updateData.relevantExperience !== undefined)
            setValues.relevantExperience = updateData.relevantExperience;
        if (updateData.location !== undefined)
            setValues.location = updateData.location;
        if (updateData.locationPreference !== undefined)
            setValues.locationPreference = updateData.locationPreference;
        if (updateData.specificLocations !== undefined)
            setValues.specificLocations = updateData.specificLocations;
        if (updateData.rateType !== undefined)
            setValues.rateType = updateData.rateType;
        if (updateData.rateAmount !== undefined)
            setValues.rateAmount = updateData.rateAmount;
        if (updateData.availabilityType !== undefined) {
            setValues.availabilityType = updateData.availabilityType;
            setValues.isAvailable = updateData.availabilityType === 'immediate';
        }
        if (updateData.availableFrom !== undefined) {
            setValues.availableFrom = updateData.availableFrom ? new Date(updateData.availableFrom) : null;
        }
        if (updateData.bio !== undefined)
            setValues.bio = updateData.bio;
        if (updateData.resumeUrl !== undefined)
            setValues.resumeUrl = updateData.resumeUrl;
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
        const [updated] = await db_1.db
            .update(schema_1.contractors)
            .set(setValues)
            .where((0, drizzle_orm_1.eq)(schema_1.contractors.id, contractorId))
            .returning();
        return updated;
    }),
});
//# sourceMappingURL=contractors.js.map