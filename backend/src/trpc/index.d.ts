export declare const appRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
        res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
    };
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    auth: import("@trpc/server").TRPCBuiltRouter<{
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
    contractors: import("@trpc/server").TRPCBuiltRouter<{
        ctx: {
            req: import("fastify").FastifyRequest<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown, import("fastify").FastifyBaseLogger, import("fastify/types/type-provider").ResolveFastifyRequestType<import("fastify").FastifyTypeProviderDefault, import("fastify").FastifySchema, import("fastify").RouteGenericInterface>>;
            res: import("fastify").FastifyReply<import("fastify").RouteGenericInterface, import("fastify").RawServerDefault, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        getAll: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                skill?: string | undefined;
                locationPreference?: string | undefined;
                minExperience?: number | undefined;
                maxExperience?: number | undefined;
                minRate?: number | undefined;
                maxRate?: number | undefined;
                rateType?: string | undefined;
                availableOnly?: boolean | undefined;
                vendorLocation?: string | undefined;
            } | undefined;
            output: {
                id: number;
                vendorId: number;
                name: string;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                location: string;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                bio: string | null;
                resumeUrl: string | null;
                createdAt: Date;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
                vendorCompany: string | null;
                vendorLocation: string | null;
                vendorCurrency: string | null;
            }[];
            meta: object;
        }>;
        getMine: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                id: number;
                vendorId: number;
                name: string;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                location: string;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                resumeUrl: string | null;
                bio: string | null;
                createdAt: Date;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
            }[];
            meta: object;
        }>;
        getById: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: number;
            };
            output: {
                id: number;
                vendorId: number;
                name: string;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                location: string;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                bio: string | null;
                resumeUrl: string | null;
                createdAt: Date;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
                vendorCompany: string | null;
                vendorLocation: string | null;
                vendorCurrency: string | null;
            } | null;
            meta: object;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                trade: string;
                primarySkill: string;
                experienceYears: number;
                location: string;
                rateAmount: number;
                secondarySkills?: string[] | undefined;
                relevantExperience?: number | undefined;
                locationPreference?: "open" | "offshore" | "onsite" | undefined;
                specificLocations?: string[] | undefined;
                rateType?: "hourly" | "daily" | "monthly" | undefined;
                availabilityType?: "immediate" | "scheduled" | undefined;
                availableFrom?: string | undefined;
                bio?: string | undefined;
                resumeUrl?: string | undefined;
            };
            output: {
                id: number;
                name: string;
                location: string;
                createdAt: Date;
                vendorId: number;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                resumeUrl: string | null;
                bio: string | null;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
            } | undefined;
            meta: object;
        }>;
        bulkCreate: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contractors: {
                    name: string;
                    trade: string;
                    primarySkill: string;
                    experienceYears: number;
                    location: string;
                    rateAmount: number;
                    secondarySkills?: string[] | undefined;
                    relevantExperience?: number | undefined;
                    locationPreference?: "open" | "offshore" | "onsite" | undefined;
                    specificLocations?: string[] | undefined;
                    rateType?: "hourly" | "daily" | "monthly" | undefined;
                    availabilityType?: "immediate" | "scheduled" | undefined;
                    availableFrom?: string | undefined;
                    bio?: string | undefined;
                }[];
            };
            output: {
                count: number;
                contractors: {
                    id: number;
                    name: string;
                    location: string;
                    createdAt: Date;
                    vendorId: number;
                    trade: string;
                    primarySkill: string | null;
                    secondarySkills: string[] | null;
                    experienceYears: number;
                    relevantExperience: number | null;
                    locationPreference: string | null;
                    specificLocations: string[] | null;
                    rateType: string | null;
                    rateAmount: number | null;
                    availabilityType: string | null;
                    availableFrom: Date | null;
                    resumeUrl: string | null;
                    bio: string | null;
                    skills: string[] | null;
                    dayRate: number | null;
                    isAvailable: boolean | null;
                }[];
            };
            meta: object;
        }>;
        exportMine: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                name: string;
                trade: string;
                primarySkill: string;
                secondarySkills: string;
                totalExperience: number;
                relevantExperience: number;
                location: string;
                locationPreference: string;
                specificLocations: string;
                rateType: string;
                rateAmount: number;
                availabilityType: string;
                availableFrom: string | undefined;
                bio: string;
            }[];
            meta: object;
        }>;
        updateAvailability: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contractorId: number;
                availabilityType: "immediate" | "scheduled";
                availableFrom?: string | undefined;
            };
            output: {
                id: number;
                vendorId: number;
                name: string;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                location: string;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                resumeUrl: string | null;
                bio: string | null;
                createdAt: Date;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
            } | undefined;
            meta: object;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contractorId: number;
                name?: string | undefined;
                trade?: string | undefined;
                primarySkill?: string | undefined;
                secondarySkills?: string[] | undefined;
                experienceYears?: number | undefined;
                relevantExperience?: number | undefined;
                location?: string | undefined;
                locationPreference?: "open" | "offshore" | "onsite" | undefined;
                specificLocations?: string[] | undefined;
                rateType?: "hourly" | "daily" | "monthly" | undefined;
                rateAmount?: number | undefined;
                availabilityType?: "immediate" | "scheduled" | undefined;
                availableFrom?: string | undefined;
                bio?: string | undefined;
                resumeUrl?: string | undefined;
            };
            output: {
                id: number;
                vendorId: number;
                name: string;
                trade: string;
                primarySkill: string | null;
                secondarySkills: string[] | null;
                experienceYears: number;
                relevantExperience: number | null;
                location: string;
                locationPreference: string | null;
                specificLocations: string[] | null;
                rateType: string | null;
                rateAmount: number | null;
                availabilityType: string | null;
                availableFrom: Date | null;
                resumeUrl: string | null;
                bio: string | null;
                createdAt: Date;
                skills: string[] | null;
                dayRate: number | null;
                isAvailable: boolean | null;
            } | undefined;
            meta: object;
        }>;
    }>>;
    bookings: import("@trpc/server").TRPCBuiltRouter<{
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
    notifications: import("@trpc/server").TRPCBuiltRouter<{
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
    users: import("@trpc/server").TRPCBuiltRouter<{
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
    requirements: import("@trpc/server").TRPCBuiltRouter<{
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
    proposals: import("@trpc/server").TRPCBuiltRouter<{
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
}>>;
export type AppRouter = typeof appRouter;
//# sourceMappingURL=index.d.ts.map