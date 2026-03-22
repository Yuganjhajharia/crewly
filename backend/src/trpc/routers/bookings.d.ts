export declare const bookingsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    getMine: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            readonly id: number;
            readonly clientId: number;
            readonly contractorId: number;
            readonly jobTitle: string;
            readonly projectScope: string;
            readonly startDate: Date;
            readonly endDate: Date;
            readonly status: string;
            readonly negotiatedRate: number | null;
            readonly negotiatedRateType: string | null;
            readonly counterOfferRate: number | null;
            readonly negotiationNote: string | null;
            readonly createdAt: Date;
            readonly contractorName: string | null;
            readonly contractorTrade: string | null;
            readonly contractorPrimarySkill: string | null;
            readonly contractorRateType: string | null;
            readonly contractorRateAmount: number | null;
            readonly contractorDayRate: number | null;
            readonly contractorLocation: string | null;
            readonly contractorExperience: number | null;
            readonly contractorRelevantExperience: number | null;
            readonly contractorVendorId: number | null;
            readonly clientCompany: string | null;
            readonly clientEmail: string | null;
        }[];
        meta: object;
    }>;
    requestBooking: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            contractorId: number;
            jobTitle: string;
            projectScope: string;
            startDate: string;
            endDate: string;
            negotiatedRate?: number | undefined;
            negotiatedRateType?: "hourly" | "daily" | "monthly" | undefined;
            negotiationNote?: string | undefined;
        };
        output: {
            id: number;
            createdAt: Date;
            clientId: number;
            contractorId: number;
            jobTitle: string;
            projectScope: string;
            startDate: Date;
            endDate: Date;
            status: string;
            negotiatedRate: number | null;
            negotiatedRateType: string | null;
            counterOfferRate: number | null;
            negotiationNote: string | null;
        };
        meta: object;
    }>;
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            bookingId: number;
            status: "confirmed" | "declined" | "completed" | "cancelled";
        };
        output: {
            id: number;
            clientId: number;
            contractorId: number;
            jobTitle: string;
            projectScope: string;
            startDate: Date;
            endDate: Date;
            status: string;
            negotiatedRate: number | null;
            negotiatedRateType: string | null;
            counterOfferRate: number | null;
            negotiationNote: string | null;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
    counterOffer: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            bookingId: number;
            counterOfferRate: number;
            negotiationNote?: string | undefined;
        };
        output: {
            id: number;
            clientId: number;
            contractorId: number;
            jobTitle: string;
            projectScope: string;
            startDate: Date;
            endDate: Date;
            status: string;
            negotiatedRate: number | null;
            negotiatedRateType: string | null;
            counterOfferRate: number | null;
            negotiationNote: string | null;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
    acceptCounterOffer: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            bookingId: number;
        };
        output: {
            id: number;
            clientId: number;
            contractorId: number;
            jobTitle: string;
            projectScope: string;
            startDate: Date;
            endDate: Date;
            status: string;
            negotiatedRate: number | null;
            negotiatedRateType: string | null;
            counterOfferRate: number | null;
            negotiationNote: string | null;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
}>>;
//# sourceMappingURL=bookings.d.ts.map