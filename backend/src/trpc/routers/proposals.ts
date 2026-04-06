import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../../db';
import { proposals, requirements, contractors, users, notifications } from '../../db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export const proposalsRouter = router({
    // Vendor: Create a proposal for a requirement
    create: protectedProcedure
        .input(z.object({
            requirementId: z.number(),
            contractorId: z.number(),
            proposedRate: z.number().optional(),
            proposedRateType: z.enum(['hourly', 'daily', 'monthly']).optional(),
            coverLetter: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.user.userId;

            // Validate the requirement exists and is open
            const [req] = await db
                .select()
                .from(requirements)
                .where(eq(requirements.id, input.requirementId));

            if (!req) {
                throw new TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
            }
            if (req.status !== 'open') {
                throw new TRPCError({ code: 'BAD_REQUEST', message: 'This requirement is no longer accepting proposals' });
            }

            // Validate vendor owns this contractor
            const [contractor] = await db
                .select()
                .from(contractors)
                .where(and(
                    eq(contractors.id, input.contractorId),
                    eq(contractors.vendorId, userId)
                ));

            if (!contractor) {
                throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only propose contractors from your own bench' });
            }

            // Check for duplicate proposal
            const [existing] = await db
                .select()
                .from(proposals)
                .where(and(
                    eq(proposals.requirementId, input.requirementId),
                    eq(proposals.contractorId, input.contractorId)
                ));

            if (existing) {
                throw new TRPCError({ code: 'CONFLICT', message: 'This contractor has already been proposed for this requirement' });
            }

            // Create the proposal
            const [newProposal] = await db.insert(proposals).values({
                requirementId: input.requirementId,
                vendorId: userId,
                contractorId: input.contractorId,
                proposedRate: input.proposedRate,
                proposedRateType: input.proposedRateType,
                coverLetter: input.coverLetter,
                status: 'pending',
            }).returning();

            // Notify the client who posted the requirement
            await db.insert(notifications).values({
                userId: req.clientId,
                type: 'proposal_received',
                message: `${ctx.user.companyName} has proposed a resource for your requirement "${req.title}".`,
                relatedRequirementId: req.id,
            });

            return newProposal;
        }),

    // Client: Get all proposals for a specific requirement they own
    getByRequirement: protectedProcedure
        .input(z.object({ requirementId: z.number() }))
        .query(async ({ ctx, input }) => {
            // Verify the client owns this requirement
            const [req] = await db
                .select()
                .from(requirements)
                .where(eq(requirements.id, input.requirementId));

            if (!req) {
                throw new TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
            }
            if (req.clientId !== ctx.user.userId) {
                throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only view proposals for your own requirements' });
            }

            const results = await db
                .select({
                    id: proposals.id,
                    requirementId: proposals.requirementId,
                    vendorId: proposals.vendorId,
                    contractorId: proposals.contractorId,
                    status: proposals.status,
                    proposedRate: proposals.proposedRate,
                    proposedRateType: proposals.proposedRateType,
                    coverLetter: proposals.coverLetter,
                    createdAt: proposals.createdAt,
                    // Contractor details
                    contractorName: contractors.name,
                    contractorTrade: contractors.trade,
                    contractorPrimarySkill: contractors.primarySkill,
                    contractorSecondarySkills: contractors.secondarySkills,
                    contractorExperience: contractors.experienceYears,
                    contractorLocation: contractors.location,
                    contractorRateAmount: contractors.rateAmount,
                    contractorRateType: contractors.rateType,
                    // Vendor details
                    vendorCompany: users.companyName,
                })
                .from(proposals)
                .leftJoin(contractors, eq(proposals.contractorId, contractors.id))
                .leftJoin(users, eq(proposals.vendorId, users.id))
                .where(eq(proposals.requirementId, input.requirementId))
                .orderBy(desc(proposals.createdAt));

            return results;
        }),

    // Client: Get proposal counts for all their requirements (for badge display)
    getCountsForMine: protectedProcedure
        .query(async ({ ctx }) => {
            const myReqs = await db
                .select({ id: requirements.id })
                .from(requirements)
                .where(eq(requirements.clientId, ctx.user.userId));

            const reqIds = myReqs.map(r => r.id);
            if (reqIds.length === 0) return {};

            const allProposals = await db
                .select({
                    requirementId: proposals.requirementId,
                })
                .from(proposals)
                .where(eq(proposals.status, 'pending'));

            // Count proposals per requirement
            const counts: Record<number, number> = {};
            for (const p of allProposals) {
                if (reqIds.includes(p.requirementId)) {
                    counts[p.requirementId] = (counts[p.requirementId] || 0) + 1;
                }
            }
            return counts;
        }),

    // Vendor: Get all proposals they've submitted
    getMyProposals: protectedProcedure
        .query(async ({ ctx }) => {
            const results = await db
                .select({
                    id: proposals.id,
                    requirementId: proposals.requirementId,
                    contractorId: proposals.contractorId,
                    status: proposals.status,
                    proposedRate: proposals.proposedRate,
                    proposedRateType: proposals.proposedRateType,
                    coverLetter: proposals.coverLetter,
                    createdAt: proposals.createdAt,
                    // Requirement details
                    requirementTitle: requirements.title,
                    requirementStatus: requirements.status,
                    // Contractor name
                    contractorName: contractors.name,
                })
                .from(proposals)
                .leftJoin(requirements, eq(proposals.requirementId, requirements.id))
                .leftJoin(contractors, eq(proposals.contractorId, contractors.id))
                .where(eq(proposals.vendorId, ctx.user.userId))
                .orderBy(desc(proposals.createdAt));

            return results;
        }),

    // Client: Update proposal status (shortlist, accept, reject)
    updateStatus: protectedProcedure
        .input(z.object({
            proposalId: z.number(),
            status: z.enum(['shortlisted', 'accepted', 'rejected']),
        }))
        .mutation(async ({ ctx, input }) => {
            // Get the proposal
            const [proposal] = await db
                .select()
                .from(proposals)
                .where(eq(proposals.id, input.proposalId));

            if (!proposal) {
                throw new TRPCError({ code: 'NOT_FOUND', message: 'Proposal not found' });
            }

            // Verify the client owns the requirement
            const [req] = await db
                .select()
                .from(requirements)
                .where(eq(requirements.id, proposal.requirementId));

            if (!req || req.clientId !== ctx.user.userId) {
                throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only manage proposals for your own requirements' });
            }

            // Update the proposal status
            const [updated] = await db
                .update(proposals)
                .set({ status: input.status })
                .where(eq(proposals.id, input.proposalId))
                .returning();

            // Notify the vendor
            const statusLabel = input.status === 'shortlisted' ? 'shortlisted' : input.status === 'accepted' ? 'accepted' : 'declined';
            await db.insert(notifications).values({
                userId: proposal.vendorId,
                type: 'proposal_update',
                message: `Your proposal for "${req.title}" has been ${statusLabel} by ${ctx.user.companyName}.`,
                relatedRequirementId: req.id,
            });

            return updated;
        }),
});
