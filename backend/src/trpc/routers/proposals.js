"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.proposalsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const server_1 = require("@trpc/server");
exports.proposalsRouter = (0, trpc_1.router)({
    // Vendor: Create a proposal for a requirement
    create: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        requirementId: zod_1.z.number(),
        contractorId: zod_1.z.number(),
        proposedRate: zod_1.z.number().optional(),
        proposedRateType: zod_1.z.enum(['hourly', 'daily', 'monthly']).optional(),
        coverLetter: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.user.userId;
        // Validate the requirement exists and is open
        const [req] = await db_1.db
            .select()
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, input.requirementId));
        if (!req) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
        }
        if (req.status !== 'open') {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'This requirement is no longer accepting proposals' });
        }
        // Validate vendor owns this contractor
        const [contractor] = await db_1.db
            .select()
            .from(schema_1.contractors)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.contractors.id, input.contractorId), (0, drizzle_orm_1.eq)(schema_1.contractors.vendorId, userId)));
        if (!contractor) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You can only propose contractors from your own bench' });
        }
        // Check for duplicate proposal
        const [existing] = await db_1.db
            .select()
            .from(schema_1.proposals)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.proposals.requirementId, input.requirementId), (0, drizzle_orm_1.eq)(schema_1.proposals.contractorId, input.contractorId)));
        if (existing) {
            throw new server_1.TRPCError({ code: 'CONFLICT', message: 'This contractor has already been proposed for this requirement' });
        }
        // Create the proposal
        const [newProposal] = await db_1.db.insert(schema_1.proposals).values({
            requirementId: input.requirementId,
            vendorId: userId,
            contractorId: input.contractorId,
            proposedRate: input.proposedRate,
            proposedRateType: input.proposedRateType,
            coverLetter: input.coverLetter,
            status: 'pending',
        }).returning();
        // Notify the client who posted the requirement
        await db_1.db.insert(schema_1.notifications).values({
            userId: req.clientId,
            type: 'proposal_received',
            message: `${ctx.user.companyName} has proposed a resource for your requirement "${req.title}".`,
            relatedRequirementId: req.id,
        });
        return newProposal;
    }),
    // Client: Get all proposals for a specific requirement they own
    getByRequirement: trpc_1.protectedProcedure
        .input(zod_1.z.object({ requirementId: zod_1.z.number() }))
        .query(async ({ ctx, input }) => {
        // Verify the client owns this requirement
        const [req] = await db_1.db
            .select()
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, input.requirementId));
        if (!req) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
        }
        if (req.clientId !== ctx.user.userId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You can only view proposals for your own requirements' });
        }
        const results = await db_1.db
            .select({
            id: schema_1.proposals.id,
            requirementId: schema_1.proposals.requirementId,
            vendorId: schema_1.proposals.vendorId,
            contractorId: schema_1.proposals.contractorId,
            status: schema_1.proposals.status,
            proposedRate: schema_1.proposals.proposedRate,
            proposedRateType: schema_1.proposals.proposedRateType,
            coverLetter: schema_1.proposals.coverLetter,
            createdAt: schema_1.proposals.createdAt,
            // Contractor details
            contractorName: schema_1.contractors.name,
            contractorTrade: schema_1.contractors.trade,
            contractorPrimarySkill: schema_1.contractors.primarySkill,
            contractorSecondarySkills: schema_1.contractors.secondarySkills,
            contractorExperience: schema_1.contractors.experienceYears,
            contractorLocation: schema_1.contractors.location,
            contractorRateAmount: schema_1.contractors.rateAmount,
            contractorRateType: schema_1.contractors.rateType,
            // Vendor details
            vendorCompany: schema_1.users.companyName,
        })
            .from(schema_1.proposals)
            .leftJoin(schema_1.contractors, (0, drizzle_orm_1.eq)(schema_1.proposals.contractorId, schema_1.contractors.id))
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.proposals.vendorId, schema_1.users.id))
            .where((0, drizzle_orm_1.eq)(schema_1.proposals.requirementId, input.requirementId))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.proposals.createdAt));
        return results;
    }),
    // Client: Get proposal counts for all their requirements (for badge display)
    getCountsForMine: trpc_1.protectedProcedure
        .query(async ({ ctx }) => {
        const myReqs = await db_1.db
            .select({ id: schema_1.requirements.id })
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.clientId, ctx.user.userId));
        const reqIds = myReqs.map(r => r.id);
        if (reqIds.length === 0)
            return {};
        const allProposals = await db_1.db
            .select({
            requirementId: schema_1.proposals.requirementId,
        })
            .from(schema_1.proposals)
            .where((0, drizzle_orm_1.eq)(schema_1.proposals.status, 'pending'));
        // Count proposals per requirement
        const counts = {};
        for (const p of allProposals) {
            if (reqIds.includes(p.requirementId)) {
                counts[p.requirementId] = (counts[p.requirementId] || 0) + 1;
            }
        }
        return counts;
    }),
    // Vendor: Get all proposals they've submitted
    getMyProposals: trpc_1.protectedProcedure
        .query(async ({ ctx }) => {
        const results = await db_1.db
            .select({
            id: schema_1.proposals.id,
            requirementId: schema_1.proposals.requirementId,
            contractorId: schema_1.proposals.contractorId,
            status: schema_1.proposals.status,
            proposedRate: schema_1.proposals.proposedRate,
            proposedRateType: schema_1.proposals.proposedRateType,
            coverLetter: schema_1.proposals.coverLetter,
            createdAt: schema_1.proposals.createdAt,
            // Requirement details
            requirementTitle: schema_1.requirements.title,
            requirementStatus: schema_1.requirements.status,
            // Contractor name
            contractorName: schema_1.contractors.name,
        })
            .from(schema_1.proposals)
            .leftJoin(schema_1.requirements, (0, drizzle_orm_1.eq)(schema_1.proposals.requirementId, schema_1.requirements.id))
            .leftJoin(schema_1.contractors, (0, drizzle_orm_1.eq)(schema_1.proposals.contractorId, schema_1.contractors.id))
            .where((0, drizzle_orm_1.eq)(schema_1.proposals.vendorId, ctx.user.userId))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.proposals.createdAt));
        return results;
    }),
    // Client: Update proposal status (shortlist, accept, reject)
    updateStatus: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        proposalId: zod_1.z.number(),
        status: zod_1.z.enum(['shortlisted', 'accepted', 'rejected']),
    }))
        .mutation(async ({ ctx, input }) => {
        // Get the proposal
        const [proposal] = await db_1.db
            .select()
            .from(schema_1.proposals)
            .where((0, drizzle_orm_1.eq)(schema_1.proposals.id, input.proposalId));
        if (!proposal) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Proposal not found' });
        }
        // Verify the client owns the requirement
        const [req] = await db_1.db
            .select()
            .from(schema_1.requirements)
            .where((0, drizzle_orm_1.eq)(schema_1.requirements.id, proposal.requirementId));
        if (!req || req.clientId !== ctx.user.userId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'You can only manage proposals for your own requirements' });
        }
        // Update the proposal status
        const [updated] = await db_1.db
            .update(schema_1.proposals)
            .set({ status: input.status })
            .where((0, drizzle_orm_1.eq)(schema_1.proposals.id, input.proposalId))
            .returning();
        // Notify the vendor
        const statusLabel = input.status === 'shortlisted' ? 'shortlisted' : input.status === 'accepted' ? 'accepted' : 'declined';
        await db_1.db.insert(schema_1.notifications).values({
            userId: proposal.vendorId,
            type: 'proposal_update',
            message: `Your proposal for "${req.title}" has been ${statusLabel} by ${ctx.user.companyName}.`,
            relatedRequirementId: req.id,
        });
        return updated;
    }),
});
//# sourceMappingURL=proposals.js.map