"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const trpc_1 = require("./trpc");
const contractors_1 = require("./routers/contractors");
const auth_1 = require("./routers/auth");
const bookings_1 = require("./routers/bookings");
const notifications_1 = require("./routers/notifications");
const users_1 = require("./routers/users");
const requirements_1 = require("./routers/requirements");
const proposals_1 = require("./routers/proposals");
exports.appRouter = (0, trpc_1.router)({
    auth: auth_1.authRouter,
    contractors: contractors_1.contractorsRouter,
    bookings: bookings_1.bookingsRouter,
    notifications: notifications_1.notificationsRouter,
    users: users_1.usersRouter,
    requirements: requirements_1.requirementsRouter,
    proposals: proposals_1.proposalsRouter,
});
//# sourceMappingURL=index.js.map