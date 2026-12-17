import cors from 'cors';
import express from 'express';
import type { ErrorRequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError } from './errors.js';
import { requireSupabaseUser } from './auth.js';
import { closePool, pool } from './db.js';
import { config } from './env.js';
import { adminRouter } from './routes/admin.js';
import { agentRouter } from './routes/agent.js';
import { employerRouter } from './routes/employer.js';
import { institutionRouter } from './routes/institution.js';
import { lmsRouter } from './routes/lms.js';
import { documentsRouter } from './routes/documents.js';
import { profileRouter } from './routes/profile.js';
import { publicRouter } from './routes/public.js';
import { roleRequestsRouter } from './routes/role-requests.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new ApiError(403, 'This application origin is not allowed.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
  maxAge: 600,
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', async (_request, response) => {
  try {
    await pool.query('select 1');
    response.json({ status: 'ok', database: 'connected' });
  } catch {
    response.status(503).json({ status: 'unavailable', database: 'disconnected' });
  }
});

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}));
app.use('/api/public', publicRouter);
app.use('/api', requireSupabaseUser);

app.use('/api/profile', profileRouter);
app.use('/api/documents', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}), documentsRouter);
app.use('/api/role-requests', roleRequestsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/agent', agentRouter);
app.use('/api/employer', employerRouter);
app.use('/api/institution', institutionRouter);
app.use('/api/lms', lmsRouter);

const distPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api') || request.path === '/health') {
      return next();
    }
    response.sendFile(resolve(distPath, 'index.html'));
  });
}

app.use((_request, response) => {
  response.status(404).json({ error: 'The requested API endpoint was not found.' });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (response.headersSent) return;
  if (error instanceof ApiError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Files must be 15 MB or smaller.'
      : 'The upload request is invalid or too large.';
    response.status(400).json({ error: message });
    return;
  }
  if (typeof error === 'object' && error !== null && 'type' in error && error.type === 'entity.too.large') {
    response.status(413).json({ error: 'The request is too large.' });
    return;
  }
  if (typeof error === 'object' && error !== null && 'type' in error && error.type === 'entity.parse.failed') {
    response.status(400).json({ error: 'The request body is not valid JSON.' });
    return;
  }
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code;
    if (code === '23505') {
      response.status(409).json({ error: 'This record already exists.' });
      return;
    }
    if (code === '23503' || code === '23514' || code === '22P02') {
      response.status(400).json({ error: 'The submitted data is invalid.' });
      return;
    }
    if (code === '42P01' || code === '3F000') {
      response.status(503).json({ error: 'The local database schema is not ready. Apply the API migrations and try again.' });
      return;
    }
  }

  console.error('Unexpected API error:', error);
  response.status(500).json({ error: error instanceof Error ? error.message : 'An unexpected server error occurred. Please try again.' });
};
app.use(errorHandler);

const port = Number(process.env.PORT) || Number(config.API_PORT) || 3000;
const server = app.listen(port, () => {
  console.info(`AllahDeen API listening on port ${port}`);
});

async function shutdown(): Promise<void> {
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.once('SIGINT', () => void shutdown());
process.once('SIGTERM', () => void shutdown());
