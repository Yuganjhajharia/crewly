"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../trpc");
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const server_1 = require("@trpc/server");
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
}
const JWT_SECRET = process.env.JWT_SECRET;
// Signup input schema
const signupInput = zod_1.z.object({
    firstName: zod_1.z.string().min(1, 'First name is required'),
    lastName: zod_1.z.string().min(1, 'Last name is required'),
    companyName: zod_1.z.string().min(1, 'Company name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    role: zod_1.z.enum(['vendor', 'client', 'both']),
});
// Login input schema
const loginInput = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
function generateToken(user) {
    return jsonwebtoken_1.default.sign({
        userId: user.id,
        email: user.email,
        role: user.role, onboardingCompleted: user.onboardingCompleted,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
    }, JWT_SECRET, { expiresIn: '7d' });
}
exports.authRouter = (0, trpc_1.router)({
    signup: trpc_1.publicProcedure
        .input(signupInput)
        .mutation(async ({ input }) => {
        // Check if user already exists
        const existing = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, input.email));
        if (existing.length > 0) {
            throw new server_1.TRPCError({ code: 'CONFLICT', message: 'An account with this email already exists' });
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(input.password, 12);
        // Create user
        const [user] = await db_1.db.insert(schema_1.users).values({
            firstName: input.firstName,
            lastName: input.lastName,
            companyName: input.companyName,
            email: input.email,
            password: hashedPassword,
            role: input.role,
            isEmailVerified: true, // auto-verify for now
        }).returning();
        if (!user) {
            throw new server_1.TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create user' });
        }
        // Generate token
        const token = generateToken(user);
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                companyName: user.companyName,
                phone: user.phone,
                industry: user.industry,
                website: user.website,
                location: user.location,
                role: user.role, onboardingCompleted: user.onboardingCompleted,
            },
        };
    }),
    verifyOtp: trpc_1.publicProcedure
        .input(zod_1.z.object({ email: zod_1.z.string().email(), otp: zod_1.z.string() }))
        .mutation(async ({ input }) => {
        const [user] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, input.email));
        if (!user)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        if (user.isEmailVerified)
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'Email already verified' });
        if (user.otpCode !== input.otp)
            throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid verification code' });
        if (user.otpExpiresAt && new Date() > user.otpExpiresAt)
            throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Verification code expired' });
        await db_1.db.update(schema_1.users).set({ isEmailVerified: true, otpCode: null }).where((0, drizzle_orm_1.eq)(schema_1.users.id, user.id));
        return { success: true, token: generateToken(user), user };
    }),
    login: trpc_1.publicProcedure
        .input(loginInput)
        .mutation(async ({ input }) => {
        // Find user
        const [user] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, input.email));
        if (!user) {
            throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
        }
        // Verify password
        const isValid = await bcryptjs_1.default.compare(input.password, user.password);
        if (!isValid) {
            throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
        }
        // Generate token
        const token = generateToken(user);
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                companyName: user.companyName,
                phone: user.phone,
                industry: user.industry,
                website: user.website,
                location: user.location,
                role: user.role, onboardingCompleted: user.onboardingCompleted,
            },
        };
    }),
    me: trpc_1.publicProcedure.query(async ({ ctx }) => {
        const authHeader = ctx.req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            const [user] = await db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, decoded.userId));
            if (!user)
                return null;
            return {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                companyName: user.companyName,
                phone: user.phone,
                industry: user.industry,
                website: user.website,
                location: user.location,
                role: user.role, onboardingCompleted: user.onboardingCompleted,
            };
        }
        catch {
            return null;
        }
    }),
});
//# sourceMappingURL=auth.js.map