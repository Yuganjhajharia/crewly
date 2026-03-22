export declare const proposalsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            requirementId: number;
            contractorId: number;
            proposedRate?: number | undefined;
            proposedRateType?: "hourly" | "daily" | "monthly" | undefined;
            coverLetter?: string | undefined;
        };
        output: {
            id: number;
            createdAt: Date;
            vendorId: number;
            contractorId: number;
            status: string;
            requirementId: number;
            proposedRate: number | null;
            proposedRateType: string | null;
            coverLetter: string | null;
        } | undefined;
        meta: object;
    }>;
    getByRequirement: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            requirementId: number;
        };
        output: {
            id: number;
            requirementId: number;
            vendorId: number;
            contractorId: number;
            status: string;
            proposedRate: number | null;
            proposedRateType: string | null;
            coverLetter: string | null;
            createdAt: Date;
            contractorName: string | null;
            contractorTrade: string | null;
            contractorPrimarySkill: string | null;
            contractorSecondarySkills: string[] | null;
            contractorExperience: number | null;
            contractorLocation: string | null;
            contractorRateAmount: number | null;
            contractorRateType: string | null;
            vendorCompany: string | null;
        }[];
        meta: object;
    }>;
    getCountsForMine: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: Record<number, number>;
        meta: object;
    }>;
    getMyProposals: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: number;
            requirementId: number;
            contractorId: number;
            status: string;
            proposedRate: number | null;
            proposedRateType: string | null;
            coverLetter: string | null;
            createdAt: Date;
            requirementTitle: string | null;
            requirementStatus: string | null;
            contractorName: string | null;
        }[];
        meta: object;
    }>;
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            proposalId: number;
            status: "shortlisted" | "accepted" | "rejected";
        };
        output: {
            id: number;
            requirementId: number;
            vendorId: number;
            contractorId: number;
            proposedRate: number | null;
            proposedRateType: string | null;
            coverLetter: string | null;
            status: string;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
}>>;
//# sourceMappingURL=proposals.d.ts.map