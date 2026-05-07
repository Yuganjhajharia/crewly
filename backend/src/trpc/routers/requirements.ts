import { z } from 'zod';
import { router, protectedProcedure, publicProcedure } from '../trpc';
import { db } from '../../db';
import { requirements, users, notifications, connections } from '../../db/schema';
import { eq, and, inArray, ilike, gte, lte, or, desc, ne } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { sendEmail } from '../../services/email';
import { postToLinkedIn } from '../../services/linkedinService';

export const requirementsRouter = router({
    getRecentActivity: publicProcedure.query(async () => {
        const recentReqs = await db
            .select({
                id: requirements.id,
                title: requirements.title,
                visibility: requirements.visibility,
                clientCompany: users.companyName,
                createdAt: requirements.createdAt,
            })
            .from(requirements)
            .leftJoin(users, eq(requirements.clientId, users.id))
            .where(and(ne(requirements.visibility, 'targeted'), ne(requirements.visibility, 'network')))
            .orderBy(desc(requirements.createdAt))
            .limit(5);

        // Map anonymous companies to keep identity hidden if visibility is anonymous
        return recentReqs.map(req => ({
            ...req,
            clientCompany: req.visibility === 'anonymous' ? 'Anonymous Company' : req.clientCompany
        }));
    }),

    // Get all open requirements (for vendors to browse)
    // Respects visibility: global shows all, anonymous hides client name, targeted only shows to targeted vendors
    getAll: protectedProcedure
        .input(z.object({
            skill: z.string().optional(),
            workMode: z.string().optional(),
            location: z.string().optional(),
            minBudget: z.number().optional(),
            maxBudget: z.number().optional(),
        }).optional())
        .query(async ({ ctx, input }) => {
            const filters = input || {};
            const userId = ctx.user.userId;

            // Load the set of clients this vendor is connected to (approved only).
            // Used to gate visibility === 'network' requirements.
            const myConnectedClients = await db
                .select({ clientId: connections.clientId })
                .from(connections)
                .where(
                    and(
                        eq(connections.vendorId, userId),
                        eq(connections.status, 'approved')
                    )
                );
            const connectedClientIds = new Set(myConnectedClients.map(c => c.clientId));

            const allRequirements = await db
                .select({
                    id: requirements.id,
                    clientId: requirements.clientId,
                    title: requirements.title,
                    skillsRequired: requirements.skillsRequired,
                    experienceMin: requirements.experienceMin,
                    experienceMax: requirements.experienceMax,
                    maxBudget: requirements.maxBudget,
                    budgetRateType: requirements.budgetRateType,
                    workMode: requirements.workMode,
                    targetLocation: requirements.targetLocation,
                    tenure: requirements.tenure,
                    startDate: requirements.startDate,
                    endDate: requirements.endDate,
                    headcount: requirements.headcount,
                    visibility: requirements.visibility,
                    targetedVendorIds: requirements.targetedVendorIds,
                    description: requirements.description,
                    status: requirements.status,
                    createdAt: requirements.createdAt,
                    // Client info
                    clientCompany: users.companyName,
                    clientLocation: users.location,
                })
                .from(requirements)
                .leftJoin(users, eq(requirements.clientId, users.id))
                .where(eq(requirements.status, 'open'))
                .orderBy(desc(requirements.createdAt));

            // Filter based on visibility and targeting
            const visibleRequirements = allRequirements.filter((req) => {
                // Owner always sees their own postings
                if (req.clientId === userId) return true;

                // Global: visible to everyone
                if (req.visibility === 'global') return true;

                // Anonymous: visible to everyone but client info hidden (handled in mapping below)
                if (req.visibility === 'anonymous') return true;

                // Targeted: only visible to specific vendors
                if (req.visibility === 'targeted') {
                    return req.targetedVendorIds?.includes(userId);
                }

                // Network: visible only to vendors with an approved connection to the client
                if (req.visibility === 'network') {
                    return connectedClientIds.has(req.clientId);
                }

                return false;
            });

            // Apply additional filters
            let filtered = visibleRequirements;

            if (filters.skill) {
                const skillLower = filters.skill.toLowerCase();
                filtered = filtered.filter((r) =>
                    (r.skillsRequired || []).some((s) => s.toLowerCase().includes(skillLower)) ||
                    r.title.toLowerCase().includes(skillLower)
                );
            }

            if (filters.workMode) {
                filtered = filtered.filter((r) => r.workMode === filters.workMode);
            }

            if (filters.location) {
                const locLower = filters.location.toLowerCase();
                filtered = filtered.filter((r) =>
                    r.targetLocation?.toLowerCase().includes(locLower)
                );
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
    getMine: protectedProcedure.query(async ({ ctx }) => {
        return await db
            .select()
            .from(requirements)
            .where(eq(requirements.clientId, ctx.user.userId))
            .orderBy(desc(requirements.createdAt));
    }),

    // Get a single requirement by ID
    getById: protectedProcedure
        .input(z.object({ id: z.number() }))
        .query(async ({ ctx, input }) => {
            const [result] = await db
                .select({
                    id: requirements.id,
                    clientId: requirements.clientId,
                    title: requirements.title,
                    skillsRequired: requirements.skillsRequired,
                    experienceMin: requirements.experienceMin,
                    experienceMax: requirements.experienceMax,
                    maxBudget: requirements.maxBudget,
                    budgetRateType: requirements.budgetRateType,
                    workMode: requirements.workMode,
                    targetLocation: requirements.targetLocation,
                    tenure: requirements.tenure,
                    startDate: requirements.startDate,
                    endDate: requirements.endDate,
                    headcount: requirements.headcount,
                    visibility: requirements.visibility,
                    targetedVendorIds: requirements.targetedVendorIds,
                    description: requirements.description,
                    status: requirements.status,
                    createdAt: requirements.createdAt,
                    clientCompany: users.companyName,
                    clientLocation: users.location,
                })
                .from(requirements)
                .leftJoin(users, eq(requirements.clientId, users.id))
                .where(eq(requirements.id, input.id));

            if (!result) return null;

            const isOwner = result.clientId === ctx.user.userId;

            // Network: only owner or approved-connected vendors may view
            if (!isOwner && result.visibility === 'network') {
                const [conn] = await db
                    .select({ id: connections.id })
                    .from(connections)
                    .where(
                        and(
                            eq(connections.vendorId, ctx.user.userId),
                            eq(connections.clientId, result.clientId),
                            eq(connections.status, 'approved')
                        )
                    );
                if (!conn) {
                    throw new TRPCError({
                        code: 'FORBIDDEN',
                        message: 'This requirement is only visible to the client\'s network',
                    });
                }
            }

            // Targeted: only owner or listed vendors may view
            if (!isOwner && result.visibility === 'targeted') {
                if (!result.targetedVendorIds?.includes(ctx.user.userId)) {
                    throw new TRPCError({
                        code: 'FORBIDDEN',
                        message: 'This requirement is not visible to you',
                    });
                }
            }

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
    create: protectedProcedure
        .input(z.object({
            title: z.string().min(1, 'Title is required'),
            skillsRequired: z.array(z.string()).min(1, 'At least one skill is required'),
            experienceMin: z.number().optional(),
            experienceMax: z.number().optional(),
            maxBudget: z.number().optional(),
            budgetRateType: z.enum(['hourly', 'daily', 'monthly']).optional(),
            workMode: z.enum(['offshore', 'onsite', 'both(offshore/onsite)']).optional(),
            targetLocation: z.string().optional(),
            tenure: z.string().optional(),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
            headcount: z.number().min(1).optional(),
            visibility: z.enum(['global', 'anonymous', 'targeted', 'network']),
            targetedVendorIds: z.array(z.number()).optional(),
            description: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            // Validate targeted visibility has vendor IDs
            if (input.visibility === 'targeted' && (!input.targetedVendorIds || input.targetedVendorIds.length === 0)) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Targeted visibility requires at least one vendor ID',
                });
            }

            const [newReq] = await db.insert(requirements).values({
                clientId: ctx.user.userId,
                title: input.title,
                skillsRequired: input.skillsRequired,
                experienceMin: input.experienceMin,
                experienceMax: input.experienceMax,
                maxBudget: input.maxBudget,
                budgetRateType: input.budgetRateType || 'monthly',
                workMode: input.workMode || 'both(offshore/onsite)',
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
                throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create requirement' });
            }

            // Notify relevant vendors
            if (input.visibility === 'targeted' && input.targetedVendorIds) {
                await Promise.all(input.targetedVendorIds.map(async (vendorId) => {
                    await db.insert(notifications).values({
                        userId: vendorId,
                        type: 'requirement_posted' as const,
                        message: `${ctx.user.companyName} has posted a requirement for "${input.title}" that matches your profile.`,
                        relatedRequirementId: newReq.id,
                    });
                    const [vend] = await db.select().from(users).where(eq(users.id, vendorId));
                    if (vend?.email) {
                        await sendEmail({
                            to: vend.email,
                            subject: 'New Targeted Requirement on Crewly',
                            html: `<p>${ctx.user.companyName} has posted a new requirement targeting your profile.</p>
                                   <p>Title: ${input.title}</p>
                                   <p>Please log in to respond to this requirement.</p>`
                        });
                    }
                }));
            } else if (input.visibility === 'network') {
                // Notify only vendors approved-connected to this client
                const networkVendors = await db
                    .select({ id: users.id, email: users.email })
                    .from(connections)
                    .leftJoin(users, eq(connections.vendorId, users.id))
                    .where(
                        and(
                            eq(connections.clientId, ctx.user.userId),
                            eq(connections.status, 'approved')
                        )
                    );

                await Promise.all(networkVendors.map(async (v) => {
                    if (!v.id) return;
                    await db.insert(notifications).values({
                        userId: v.id,
                        type: 'requirement_posted' as const,
                        message: `${ctx.user.companyName} posted a network-only requirement: "${input.title}".`,
                        relatedRequirementId: newReq.id,
                    });
                    if (v.email) {
                        await sendEmail({
                            to: v.email,
                            subject: 'New Network Requirement on Crewly',
                            html: `<p>${ctx.user.companyName} has posted a new requirement to their network.</p>
                                   <p>Title: ${input.title}</p>
                                   <p>Please log in to view and respond.</p>`
                        });
                    }
                }));
            } else if (input.visibility === 'global' || input.visibility === 'anonymous') {
                const [allVendors, bothUsers] = await Promise.all([
                    db.select({ id: users.id, email: users.email }).from(users).where(eq(users.role, 'vendor')),
                    db.select({ id: users.id, email: users.email }).from(users).where(eq(users.role, 'both')),
                ]);

                const allFilteredVendors = [...allVendors, ...bothUsers]
                    .filter((v) => v.id !== ctx.user.userId);

                if (allFilteredVendors.length > 0) {
                    const companyName = input.visibility === 'anonymous'
                        ? 'An anonymous company'
                        : ctx.user.companyName;

                    await Promise.all(allFilteredVendors.map(async (v) => {
                        await db.insert(notifications).values({
                            userId: v.id,
                            type: 'requirement_posted' as const,
                            message: `${companyName} is looking for "${input.title}". Check if you have matching resources!`,
                            relatedRequirementId: newReq.id,
                        });
                        if (v.email) {
                            await sendEmail({
                                to: v.email,
                                subject: 'New Requirement Posted on Crewly',
                                html: `<p>${companyName} has posted a new requirement that you might be interested in.</p>
                                       <p>Title: ${input.title}</p>
                                       <p>Please log in to submit a proposal or check the details.</p>`
                            });
                        }
                    }));
                }
            }

            const workMode = input.workMode === 'offshore' ? 'Offshore'
                : input.workMode === 'onsite' ? 'Onsite'
                : 'Offshore / Onsite';
            void postToLinkedIn(
                `📢 New Requirement Posted on Crewlyy!\n` +
                `🔍 Looking for: ${input.title}\n` +
                `📍 Location: ${input.targetLocation || 'Open'}\n` +
                `⏱️ Duration: ${input.tenure || 'Flexible'}\n` +
                `💰 Budget: ${input.maxBudget ? `${input.maxBudget}/${input.budgetRateType || 'monthly'}` : 'Open to discussion'}\n` +
                `🌐 Work Mode: ${workMode}\n` +
                `🔗 www.crewlyy.com/dashboard/opportunities\n` +
                `#Hiring #Contractors #Staffing #Crewlyy`
            );

            return newReq;
        }),

    // Update requirement status (close, fulfill, etc.)
    updateStatus: protectedProcedure
        .input(z.object({
            requirementId: z.number(),
            status: z.enum(['open', 'closed', 'fulfilled']),
        }))
        .mutation(async ({ ctx, input }) => {
            const [req] = await db
                .select()
                .from(requirements)
                .where(eq(requirements.id, input.requirementId));

            if (!req) {
                throw new TRPCError({ code: 'NOT_FOUND', message: 'Requirement not found' });
            }

            if (req.clientId !== ctx.user.userId) {
                throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only update your own requirements' });
            }

            const [updated] = await db
                .update(requirements)
                .set({ status: input.status })
                .where(eq(requirements.id, input.requirementId))
                .returning();

            return updated;
        }),
});
