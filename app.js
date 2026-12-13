import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import complaintsRouter from './routes/complaints.js';
import analyticsRouter from './routes/analytics.js';

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(
  cors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Pakistan Citizen Portal — Data Mining Backend API',
    endpoints: [
      'GET /api/health',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'GET /api/complaints',
      'POST /api/complaints',
      'GET /api/complaints/:id',
      'PATCH /api/complaints/:id',
      'DELETE /api/complaints/:id',
      'POST /api/predict',
      'GET /api/analytics',
      'POST /api/seed',
    ],
  });
});

app.use('/api/auth', authRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api', analyticsRouter);

app.use((err, _req, res, _next) => {
  console.error('[PCP Backend Error]', err);
  res.status(500).json({ ok: false, error: err.message || 'Internal server error' });
});

export default app;
