import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthConfig } from '../types/config.types';
import { logger } from '../utils/logger';

export class AuthMiddleware {
  private jwtSecret: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'default-secret-change-this';
  }

  createAuthMiddleware(authConfig: AuthConfig) {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!authConfig || authConfig.type === 'none') {
        return next();
      }

      try {
        switch (authConfig.type) {
          case 'jwt':
            return this.validateJWT(req, res, next);
          case 'apikey':
            return this.validateApiKey(req, res, next, authConfig);
          case 'oauth2':
            return this.validateOAuth2(req, res, next);
          case 'basic':
            return this.validateBasic(req, res, next);
          default:
            return next();
        }
      } catch (error) {
        logger.error('Auth middleware error:', error);
        return res.status(401).json({
          error: 'Authentication failed',
          message: 'Invalid or missing authentication credentials',
        });
      }
    };
  }

  private validateJWT(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header',
      });
      return;
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      (req as any).user = decoded;
      next();
    } catch (error) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }
  }

  private validateApiKey(req: Request, res: Response, next: NextFunction, authConfig: AuthConfig): void {
    const apiKeyHeader = authConfig.apiKeyHeader || 'x-api-key';
    const apiKey = req.headers[apiKeyHeader.toLowerCase()] as string;

    if (!apiKey) {
      res.status(401).json({
        error: 'Unauthorized',
        message: `Missing API key in header: ${apiKeyHeader}`,
      });
      return;
    }

    if (authConfig.validApiKeys && !authConfig.validApiKeys.includes(apiKey)) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid API key',
      });
      return;
    }

    next();
  }

  private validateOAuth2(req: Request, res: Response, next: NextFunction) {
    return this.validateJWT(req, res, next);
  }

  private validateBasic(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Basic ')) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header',
      });
      return;
    }

    const credentials = Buffer.from(authHeader.substring(6), 'base64').toString();
    const [username, password] = credentials.split(':');

    if (!username || !password) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid credentials format',
      });
      return;
    }

    (req as any).user = { username };
    next();
  }

  generateToken(payload: any, expiresIn?: string): string {
    const expiry = expiresIn || process.env.JWT_EXPIRY || '1h';
    return jwt.sign(payload, this.jwtSecret, { expiresIn: expiry } as jwt.SignOptions);
  }
}

export const authMiddleware = new AuthMiddleware();
