export declare const notificationsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            id: number;
            userId: number;
            type: string;
            message: string;
            isRead: boolean;
            relatedBookingId: number | null;
            relatedRequirementId: number | null;
            createdAt: Date;
        }[];
        meta: object;
    }>;
    markRead: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: number;
        };
        output: {
            id: number;
            userId: number;
            type: string;
            message: string;
            isRead: boolean;
            relatedBookingId: number | null;
            relatedRequirementId: number | null;
            createdAt: Date;
        } | undefined;
        meta: object;
    }>;
    markAllRead: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            success: boolean;
        };
        meta: object;
    }>;
}>>;
//# sourceMappingURL=notifications.d.ts.map