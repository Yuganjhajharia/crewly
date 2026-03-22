"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirementsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const server_1 = require("@trpc/server");
const email_1 = require("../../services/email");
exports.requirementsRouter = (0, trpc_1.router)({
    getRecentActivity: trpc_1.publicProcedure.query(async () => {
        const recentReqs = await db_1.db
            .select({
            id: schema_1.requirements.id,
            title: schema_1.requirements.title,
            visibility: schema_1.requirements.visibility,
            clientCompany: schema_1.users.companyName,
            createdAt: schema_1.requirements.createdAt,
        })
            .from(schema_1.requirements)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.requirements.clientId, schema_1.users.id))
            .where((0, drizzle_orm_1.ne)(schema_1.requirements.visibility, 'targeted'))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.requirements.createdAt))
            .limit(5);
        // Map anonymous companies to keep identity hidden if visibility is anonymous
        return recentReqs.map(req => ({
            ...req,
            clientCompany: req.visibility === 'anonymous' ? 'Anonymous Company' : req.clientCompany
        }));
    }),
    // Get all open requirements (for vendors to browse)
    // Respects visibility: global shows all, anonymous hides client name, targeted only shows to targeted vendors
    getAll: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        skill: zod_1.z.string().optional(),
        workMode: zod_1.z.string().optional(),
        location: zod_1.z.string().optional(),
        minBudget: zod_1.z.number().optional(),
        maxBudget: zod_1.z.number().optional(),
    }).optional())
        .query(async ({ ctx, input }) => {
        const filters = input || {};
        const userId = ctx.user.userId;
        const allRequirements = await db_1.db
            .select({
            id: schema_1.requirements.id,
            clientId: schema_1.requirements.clientId,
            title: schema_1.requirements.title,
            skillsRequired: schema_1.requirements.skillsRequired,
            experienceMin: schema_1.requirements.experienceMin,
            experienceMax: schema_1.requirements.experienceMax,
            maxBudget: schema_1.requirements.maxBudget,
            budgetRateType: schema_1.requirements.budgetRateType,
            workMode: schema_1.requirements.workMode,
            targetLocation: schema_1.requirements.targetLocation,
            tenure: schema_1.requirements.tenure,
            startDate: schema_1.requirements.startDate,
            endDate: schema_1.requirements.endDate,
            headcount: schema_1.requirements.headcount,
            visibility: schema_1.requirements.visibility,
            targetedVendorIds: schema_1.requirements.targetedVendorIds,
            description: schema_1.requirements.description,
            status: schema_1.requirements.status,
            createdAt: schema_1.requirements.createdAt,
            // Client info
            clientCompany: schema_1.users.companyName,
            clientLocation: schema_1.users.location,
        })
            .from(schema_1.requirements)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.requirements.clientId, schema_1.users.id))
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.status, 'open'))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.requirements.createdAt));
        // Filter based on visibility and targeting
        const visibleRequirements = allRequirements.filter((req) => {
            // Global: visible to everyone
            if (req.visibility === 'global')
                return true;
            // Anonymous: visible to everyone but client info hidden (handled in mapping below)
            if (req.visibility === 'anonymous')
                return true;
            // Targeted: only visible to specific vendors
            if (req.visibility === 'targeted') {
                return req.targetedVendorIds?.includes(userId);
            }
            return false;
        });
        // Apply additional filters
        let filtered = visibleRequirements;
        if (filters.skill) {
            const skillLower = filters.skill.toLowerCase();
            filtered = filtered.filter((r) => (r.skillsRequired || []).some((s) => s.toLowerCase().includes(skillLower)) ||
                r.title.toLowerCase().includes(skillLower));
        }
        if (filters.workMode) {
            filtered = filtered.filter((r) => r.workMode === filters.workMode);
        }
        if (filters.location) {
            const locLower = filters.location.toLowerCase();
            filtered = filtered.filter((r) => r.targetLocation?.toLowerCase().includes(locLower));
        }
        if (filters.minBudget !== undefined) {
            filtered = filtered.filter((r) => (r.maxBudget || 0) >= (filters.minBudget || 0));
        }
        if (filters.maxBudget !== undefined) {
            filtered = filtered.filter((r) => (r.maxBudget || Infinity) <= (filters.maxBudget || Infinity));
        }
        // Mask client info for anonymous postings
        return filtered.map((req) => ({
            ...req,
            clientCompany: req.visibility === 'anonymous' ? 'Anonymous Company' : req.clientCompany,
            clientLocation: req.visibility === 'anonymous'
                ? (req.clientLocation ? `A company from ${req.clientLocation}` : 'Undisclosed')
                : req.clientLocation,
            clientId: req.visibility === 'anonymous' ? null : req.clientId,
            targetedVendorIds: undefined, // Never expose this to vendors
        }));
    }),
    // Get my posted requirements (as a client)
    getMine: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        return await db_1.db
            .select()
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.clientId, ctx.user.userId))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.requirements.createdAt));
    }),
    // Get a single requirement by ID
    getById: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.number() }))
        .query(async ({ ctx, input }) => {
        const [result] = await db_1.db
            .select({
            id: schema_1.requirements.id,
            clientId: schema_1.requirements.clientId,
            title: schema_1.requirements.title,
            skillsRequired: schema_1.requirements.skillsRequired,
            experienceMin: schema_1.requirements.experienceMin,
            experienceMax: schema_1.requirements.experienceMax,
            maxBudget: schema_1.requirements.maxBudget,
            budgetRateType: schema_1.requirements.budgetRateType,
            workMode: schema_1.requirements.workMode,
            targetLocation: schema_1.requirements.targetLocation,
            tenure: schema_1.requirements.tenure,
            startDate: schema_1.requirements.startDate,
            endDate: schema_1.requirements.endDate,
            headcount: schema_1.requirements.headcount,
            visibility: schema_1.requirements.visibility,
            targetedVendorIds: schema_1.requirements.targetedVendorIds,
            description: schema_1.requirements.description,
            status: schema_1.requirements.status,
            createdAt: schema_1.requirements.createdAt,
            clientCompany: schema_1.users.companyName,
            clientLocation: schema_1.users.location,
        })
            .from(schema_1.requirements)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.requirements.clientId, schema_1.users.id))
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, input.id));
        if (!result)
            return null;
        // Only mask if user is NOT the owner
        const isOwner = result.clientId === ctx.user.userId;
        if (!isOwner && result.visibility === 'anonymous') {
            return {
                ...result,
                clientCompany: 'Anonymous Company',
                clientLocation: result.clientLocation ? `A company from ${result.clientLocation}` : 'Undisclosed',
                clientId: null,
                targetedVendorIds: undefined,
            };
        }
        return result;
    }),
    // Post a new requirement
    create: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required'),
        skillsRequired: zod_1.z.array(zod_1.z.string()).min(1, 'At least one skill is required'),
        experienceMin: zod_1.z.number().optional(),
        experienceMax: zod_1.z.number().optional(),
        maxBudget: zod_1.z.number().optional(),
        budgetRateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).optional(),
        workMode: zod_1.z.enum(['offshore', 'onsite', 'open']).optional(),
        targetLocation: zod_1.z.string().optional(),
        tenure: zod_1.z.string().optional(),
        startDate: zod_1.z.string().optional(),
        endDate: zod_1.z.string().optional(),
        headcount: zod_1.z.number().min(1).optional(),
        visibility: zod_1.z.enum(['global', 'anonymous', 'targeted']),
        targetedVendorIds: zod_1.z.array(zod_1.z.number()).optional(),
        description: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        // Validate targeted visibility has vendor IDs
        if (input.visibility === 'targeted' && (!input.targetedVendorIds || input.targetedVendorIds.length === 0)) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Targeted visibility requires at least one vendor ID',
            });
        }
        const [newReq] = await db_1.db.insert(schema_1.requirements).values({
            clientId: ctx.user.userId,
            title: input.title,
            skillsRequired: input.skillsRequired,
            experienceMin: input.experienceMin,
            experienceMax: input.experienceMax,
            maxBudget: input.maxBudget,
            budgetRateType: input.budgetRateType || 'monthly',
            workMode: input.workMode || 'open',
            targetLocation: input.targetLocation,
            tenure: input.tenure,
            startDate: input.startDate ? new Date(input.startDate) : null,
            endDate: input.endDate ? new Date(input.endDate) : null,
            headcount: input.headcount || 1,
            visibility: input.visibility,
            targetedVendorIds: input.targetedVendorIds || null,
            description: input.description,
            status: 'open',
        }).returning();
        if (!newReq) {
            throw new server_1.TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create requirement' });
        }
        // Notify relevant vendors
        if (input.visibility === 'targeted' && input.targetedVendorIds) {
            // Notify only targeted vendors
            for (const vendorId of input.targetedVendorIds) {
                await db_1.db.insert(schema_1.notifications).values({
                    userId: vendorId,
                    type: 'requirement_posted',
                    message: `${ctx.user.companyName} has posted a requirement for "${input.title}" that matches your profile.`,
                    relatedRequirementId: newReq.id,
                });
                const [vend] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, vendorId));
                if (vend?.email) {
                    await (0, email_1.sendEmail)({
                        to: vend.email,
                        subject: 'New Targeted Requirement on Crewly',
                        html: `<p>${ctx.user.companyName} has posted a new requirement targeting your profile.</p>
                                   <p>Title: ${input.title}</p>
                                   <p>Please log in to respond to this requirement.</p>`
                    });
                }
            }
        }
        else if (input.visibility === 'global' || input.visibility === 'anonymous') {
            // Notify all vendors
            const allVendors = await db_1.db
                .select({ id: schema_1.users.id, email: schema_1.users.email })
                .from(schema_1.users)
                .where((0, drizzle_orm_1.eq)(schema_1.users.role, 'vendor'));
            // Also notify users with role 'both'
            const bothUsers = await db_1.db
                .select({ id: schema_1.users.id, email: schema_1.users.email })
                .from(schema_1.users)
                .where((0, drizzle_orm_1.eq)(schema_1.users.role, 'both'));
            const allFilteredVendors = [...allVendors, ...bothUsers]
                .filter((v) => v.id !== ctx.user.userId); // Don't notify yourself
            if (allFilteredVendors.length > 0) {
                const companyName = input.visibility === 'anonymous'
                    ? 'An anonymous company'
                    : ctx.user.companyName;
                for (const v of allFilteredVendors) {
                    await db_1.db.insert(schema_1.notifications).values({
                        userId: v.id,
                        type: 'requirement_posted',
                        message: `${companyName} is looking for "${input.title}". Check if you have matching resources!`,
                        relatedRequirementId: newReq.id,
                    });
                    if (v.email) {
                        await (0, email_1.sendEmail)({
                            to: v.email,
                            subject: 'New Requirement Posted on Crewly',
                            html: `<p>${companyName} has posted a new requirement that you might be interested in.</p>
                                       <p>Title: ${input.title}</p>
                                       <p>Please log in to submit a proposal or check the details.</p>`
                        });
                    }
                }
            }
        }
        return newReq;
    }),
    // Update requirement status (close, fulfill, etc.)
    updateStatus: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        requirementId: zod_1.z.number(),
        status: zod_1.z.enum(['open', 'closed', 'fulfilled']),
    }))
        .mutation(async ({ ctx, input }) => {
        const [req] = await db_1.db
            .select()
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, input.requirementId));
        if (!req) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
        }
        if (req.clientId !== ctx.user.userId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You can only update your own requirements' });
        }
        const [updated] = await db_1.db
            .update(schema_1.requirements)
            .set({ status: input.status })
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, input.requirementId))
            .returning();
        return updated;
    }),
});
//# sourceMappingURL=requirements.js.map