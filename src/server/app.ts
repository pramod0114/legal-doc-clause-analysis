import express, { Express } from 'express';
import path from 'path';
import authRouter from './routes/auth.ts';
import documentsRouter from './routes/documents.ts';
import comparisonsRouter from './routes/comparisons.ts';
import adminRouter from './routes/admin.ts';

export function createExpressApp(): Express {
  const app = express();

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // CORS Headers
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Static files in /public (sample contract downloads, assets)
  app.use(express.static(path.join(process.cwd(), 'public')));

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/documents', documentsRouter);
  app.use('/api/comparisons', comparisonsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/dashboard', adminRouter);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'LexiClause AI Platform',
      environment: process.env.VERCEL ? 'vercel-serverless' : 'node-runtime',
      timestamp: new Date().toISOString()
    });
  });

  return app;
}
