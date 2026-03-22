export declare const authRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    signup: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            firstName: string;
            lastName: string;
            companyName: string;
            email: string;
            password: string;
            role: "vendor" | "client" | "both";
        };
        output: {
            token: string;
            user: {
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
        };
        meta: object;
    }>;
    verifyOtp: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            email: string;
            otp: string;
        };
        output: {
            success: boolean;
            token: string;
            user: {
                id: number;
                email: string;
                password: string;
                firstName: string;
                lastName: string;
                companyName: string;
                phone: string | null;
                industry: string | null;
                website: string | null;
                location: string | null;
                role: string;
                currency: string | null;
                empanelledClients: string[] | null;
                createdAt: Date;
                isEmailVerified: boolean;
                onboardingCompleted: boolean;
                otpCode: string | null;
                otpExpiresAt: Date | null;
            };
        };
        meta: object;
    }>;
    login: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            email: string;
            password: string;
        };
        output: {
            token: string;
            user: {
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
        };
        meta: object;
    }>;
    me: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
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
        } | null;
        meta: object;
    }>;
}>>;
//# sourceMappingURL=auth.d.ts.map