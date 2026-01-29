import { Router, Request, Response } from 'express';
import { BankConfig } from '../types/config.types';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimiter } from '../middleware/rateLimiter.middleware';
import { mockEngine } from './mockEngine';
import { logger } from '../utils/logger';

export class BankRouter {
  createRouter(bankConfig: BankConfig): Router {
    const router = Router();

    if (bankConfig.rateLimiting) {
      router.use(rateLimiter.createRateLimitMiddleware(bankConfig.rateLimiting));
    }

    if (bankConfig.auth?.type === 'oauth2' && bankConfig.auth.tokenEndpoint) {
      this.setupTokenEndpoint(router, bankConfig);
    }

    bankConfig.endpoints.forEach(endpoint => {
      this.registerEndpoint(router, endpoint, bankConfig);
    });

    return router;
  }

  private setupTokenEndpoint(router: Router, bankConfig: BankConfig): void {
    const tokenPath = bankConfig.auth!.tokenEndpoint!;
    
    router.post(tokenPath, (req: Request, res: Response): void => {
      const { grant_type, client_id } = req.body;

      if (!grant_type || !client_id) {
        res.status(400).json({
          error: 'invalid_request',
          error_description: 'Missing required parameters',
        });
        return;
      }

      const token = authMiddleware.generateToken(
        { client_id, bank: bankConfig.bank.code },
        bankConfig.auth!.tokenExpiry
      );

      logger.info(`Generated token for ${client_id} on ${bankConfig.bank.code}`);

      res.json({
        access_token: token,
        token_type: 'Bearer',
        expires_in: 3600,
      });
    });
  }

  private registerEndpoint(router: Router, endpoint: any, bankConfig: BankConfig): void {
    const method = endpoint.method.toLowerCase();
    const handler = async (req: Request, res: Response) => {
      await mockEngine.handleRequest(req, res, endpoint, bankConfig);
    };

    const middlewares = [];

    if (endpoint.auth && bankConfig.auth) {
      middlewares.push(authMiddleware.createAuthMiddleware(bankConfig.auth));
    }

    middlewares.push(handler);

    logger.debug(`Registering ${endpoint.method} ${endpoint.path} for ${bankConfig.bank.code}`);

    switch (method) {
      case 'get':
        router.get(endpoint.path, ...middlewares);
        break;
      case 'post':
        router.post(endpoint.path, ...middlewares);
        break;
      case 'put':
        router.put(endpoint.path, ...middlewares);
        break;
      case 'patch':
        router.patch(endpoint.path, ...middlewares);
        break;
      case 'delete':
        router.delete(endpoint.path, ...middlewares);
        break;
      default:
        logger.warn(`Unsupported HTTP method: ${endpoint.method}`);
    }
  }
}

export const bankRouter = new BankRouter();
