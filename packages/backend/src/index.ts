import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createErrorResponse, HTTP_STATUS } from '@mspl/shared';
import apiRouter from './routes/index.js';

const app = express();
const PORT = parseInt(process.env.PORT || '4000', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// ─── Middleware ──────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ─────────────────────────────────────────
app.use('/api', apiRouter);

// ─── 404 Handler ────────────────────────────────────────
app.use((_req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json(createErrorResponse('Route not found'));
});

// ─── Global Error Handler ───────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(createErrorResponse('Internal server error'));
});

// ─── Start Server ───────────────────────────────────────
app.listen(PORT, () => {
  console.info(`🚀 Backend server running at http://localhost:${PORT}`);
  console.info(`📋 API available at http://localhost:${PORT}/api`);
  console.info(`❤️  Health check at http://localhost:${PORT}/api/health`);
});

export default app;
