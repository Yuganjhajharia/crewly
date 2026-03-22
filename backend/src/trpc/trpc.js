"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protectedProcedure = exports.publicProcedure = exports.router = void 0;
exports.createContext = createContext;
const server_1 = require("@trpc/server");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
}
const JWT_SECRET = process.env.JWT_SECRET;
// Context creation function
function createContext({ req, res }) {
    return { req, res };
}
// Initialize tRPC
const t = server_1.initTRPC.context().create();
// Middleware to extract authenticated user from JWT
const isAuthed = t.middleware(({ ctx, next }) => {
    const authHeader = ctx.req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
    }
    const token = authHeader.slice(7);
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        return next({ ctx: { ...ctx, user: decoded } });
    }
    catch {
        throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid token' });
    }
});
// Base router and procedure helpers
exports.router = t.router;
exports.publicProcedure = t.procedure;
exports.protectedProcedure = t.procedure.use(isAuthed);
//# sourceMappingURL=trpc.js.map