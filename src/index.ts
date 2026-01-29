import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { configLoader } from './core/configLoader';
import { bankRouter } from './core/router';
import { mockEngine } from './core/mockEngine';
import { logger } from './utils/logger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

app.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'Mock Banking Server',
    version: '1.0.0',
    description: 'A unified, configuration-driven mock banking API server',
    endpoints: {
      health: '/health',
      banks: '/api/banks',
      reload: '/api/reload',
      reset: '/api/reset',
    },
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/api/banks', (_req: Request, res: Response) => {
  const configs = configLoader.getAllConfigs();
  const banks = configs.map(config => ({
    code: config.bank.code,
    name: config.bank.name,
    version: config.bank.version,
    baseUrl: config.bank.baseUrl,
    description: config.bank.description,
    endpoints: config.endpoints.map(ep => ({
      path: `${config.bank.baseUrl}${ep.path}`,
      method: ep.method,
      description: ep.description,
      requiresAuth: ep.auth,
    })),
  }));

  res.json({
    count: banks.length,
    banks,
  });
});

app.post('/api/reload', (_req: Request, res: Response) => {
  try {
    configLoader.reloadConfigs();
    setupBankRoutes();
    
    res.json({
      message: 'Configurations reloaded successfully',
      count: configLoader.getAllConfigs().length,
    });
  } catch (error) {
    logger.error('Failed to reload configurations:', error);
    res.status(500).json({
      error: 'Failed to reload configurations',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.post('/api/reset', (_req: Request, res: Response) => {
  mockEngine.resetState();
  res.json({
    message: 'Mock state reset successfully',
  });
});

function setupBankRoutes(): void {
  const configs = configLoader.loadAllConfigs();
  
  configs.forEach(config => {
    const router = bankRouter.createRouter(config);
    app.use(config.bank.baseUrl, router);
    logger.info(`Registered routes for ${config.bank.name} at ${config.bank.baseUrl}`);
  });
}

setupBankRoutes();

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    path: req.path,
  });
});

app.use((err: Error, _req: Request, res: Response, _next: any) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
  });
});

app.listen(PORT, () => {
  logger.info(`Mock Banking Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Loaded ${configLoader.getAllConfigs().length} bank configuration(s)`);
  console.log(`\n🚀 Mock Banking Server is running!`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api/banks\n`);
});
