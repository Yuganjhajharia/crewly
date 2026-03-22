export declare const requirementsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    getRecentActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            clientCompany: string | null;
            id: number;
            title: string;
            visibility: string | null;
            createdAt: Date;
        }[];
        meta: object;
    }>;
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            skill?: string | undefined;
            workMode?: string | undefined;
            location?: string | undefined;
            minBudget?: number | undefined;
            maxBudget?: number | undefined;
        } | undefined;
        output: {
            clientCompany: string | null;
            clientLocation: string | null;
            clientId: number | null;
            targetedVendorIds: undefined;
            id: number;
            title: string;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            startDate: Date | null;
            endDate: Date | null;
            headcount: number | null;
            visibility: string | null;
            description: string | null;
            status: string;
            createdAt: Date;
        }[];
        meta: object;
    }>;
    getMine: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: number;
            clientId: number;
            title: string;
            description: string | null;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            startDate: Date | null;
            endDate: Date | null;
            headcount: number | null;
            visibility: string | null;
            targetedVendorIds: number[] | null;
            status: string;
            createdAt: Date;
        }[];
        meta: object;
    }>;
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: number;
        };
        output: {
            id: number;
            clientId: number;
            title: string;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            startDate: Date | null;
            endDate: Date | null;
            headcount: number | null;
            visibility: string | null;
            targetedVendorIds: number[] | null;
            description: string | null;
            status: string;
            createdAt: Date;
            clientCompany: string | null;
            clientLocation: string | null;
        } | {
            clientCompany: string;
            clientLocation: string;
            clientId: null;
            targetedVendorIds: undefined;
            id: number;
            title: string;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            startDate: Date | null;
            endDate: Date | null;
            headcount: number | null;
            visibility: string | null;
            description: string | null;
            status: string;
            createdAt: Date;
        } | null;
        meta: object;
    }>;
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            title: string;
            skillsRequired: string[];
            visibility: "global" | "anonymous" | "targeted";
            experienceMin?: number | undefined;
            experienceMax?: number | undefined;
            maxBudget?: number | undefined;
            budgetRateType?: "hourly" | "daily" | "monthly" | undefined;
            workMode?: "open" | "offshore" | "onsite" | undefined;
            targetLocation?: string | undefined;
            tenure?: string | undefined;
            startDate?: string | undefined;
            endDate?: string | undefined;
            headcount?: number | undefined;
            targetedVendorIds?: number[] | undefined;
            description?: string | undefined;
        };
        output: {
            id: number;
            createdAt: Date;
            clientId: number;
            startDate: Date | null;
            endDate: Date | null;
            status: string;
            title: string;
            description: string | null;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            headcount: number | null;
            visibility: string | null;
            targetedVendorIds: number[] | null;
        };
        meta: object;
    }>;
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            requirementId: number;
            status: "open" | "closed" | "fulfilled";
        };
        output: {
            id: number;
            clientId: number;
            title: string;
            description: string | null;
            skillsRequired: string[] | null;
            experienceMin: number | null;
            experienceMax: number | null;
            maxBudget: number | null;
            budgetRateType: string | null;
            workMode: string | null;
            targetLocation: string | null;
            tenure: string | null;
            startDate: Date | null;
            endDate: Date | null;
            headcount: number | null;
            visibility: string | null;
            targetedVendorIds: number[] | null;
            status: string;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
}>>;
//# sourceMappingURL=requirements.d.ts.map