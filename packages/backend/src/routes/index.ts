import { Router, Request, Response } from 'express';
import { createApiResponse } from '@mspl/shared';
import healthRouter from './health.js';
import authRouter from './auth.js';
import usersRouter from './users.js';

const apiRouter = Router();

// Mount sub-routers
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);

// Catch-all for undefined API routes
apiRouter.use((_req: Request, res: Response) => {
  res.status(404).json(createApiResponse(null, 'API route not found'));
});

export default apiRouter;
