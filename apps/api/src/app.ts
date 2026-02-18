import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { authRouter } from './api/auth.routes.js';
import { companyRouter } from './api/company.routes.js';
import { jobRouter } from './api/job.routes.js';
import { resumeRouter } from './api/resume.routes.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { HttpError } from './utils/errors.js';

export const app = express();

app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (env.NODE_ENV === 'development') {
        return callback(null, true);
      }

      if (origin === env.CORS_ORIGIN) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'meritai-api',
    status: 'ok',
    docs: {
      health: '/health',
      authBase: '/api/v1/auth',
    },
  });
});

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'meritai-api' });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/companies', companyRouter);
app.use('/api/v1/jobs', jobRouter);
app.use('/api/v1/resumes', resumeRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }

  logger.error({ err }, 'Unhandled application error');
  return res.status(500).json({ message: 'Internal server error' });
});
