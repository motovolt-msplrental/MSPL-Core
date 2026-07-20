import { Router, Request, Response } from 'express';
import { createApiResponse, HTTP_STATUS } from '@mspl/shared';

const healthRouter = Router();

healthRouter.get('/', (_req: Request, res: Response) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  };

  res.status(HTTP_STATUS.OK).json(createApiResponse(healthData, 'Service is healthy'));
});

export default healthRouter;
