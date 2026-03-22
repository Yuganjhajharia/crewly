export declare const usersRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    updateProfile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            firstName?: string | undefined;
            lastName?: string | undefined;
            companyName?: string | undefined;
            email?: string | undefined;
            phone?: string | undefined;
            industry?: string | undefined;
            website?: string | undefined;
            location?: string | undefined;
        };
        output: {
            id: number;
            email: string;
            firstName: string;
            lastName: string;
            companyName: string;
            phone: string | null;
            industry: string | null;
            website: string | null;
            location: string | null;
            role: string;
            onboardingCompleted: boolean;
        };
        meta: object;
    }>;
    completeOnboarding: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            success: boolean;
            onboardingCompleted: boolean;
        };
        meta: object;
    }>;
}>>;
//# sourceMappingURL=users.d.ts.map