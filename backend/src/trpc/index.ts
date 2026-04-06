import { router } from './trpc';
import { contractorsRouter } from './routers/contractors';
import { authRouter } from './routers/auth';
import { bookingsRouter } from './routers/bookings';
import { notificationsRouter } from './routers/notifications';
import { usersRouter } from './routers/users';
import { requirementsRouter } from './routers/requirements';
import { proposalsRouter } from './routers/proposals';

export const appRouter = router({
  auth: authRouter,
  contractors: contractorsRouter,
  bookings: bookingsRouter,
  notifications: notificationsRouter,
  users: usersRouter,
  requirements: requirementsRouter,
  proposals: proposalsRouter,
});

export type AppRouter = typeof appRouter;