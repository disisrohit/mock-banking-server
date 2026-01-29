import { Request, Response, NextFunction } from 'express';
import { RateLimitConfig } from '../types/config.types';
import { logger } from '../utils/logger';

interface RateLimitStore {
  count: number;
  resetTime: number;
}

export class RateLimiter {
  private store: Map<string, RateLimitStore> = new Map();

  createRateLimitMiddleware(config?: RateLimitConfig) {
    const windowMs = config?.windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000');
    const maxRequests = config?.maxRequests || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100');

    return (req: Request, res: Response, next: NextFunction): void => {
      const identifier = this.getIdentifier(req);
      const now = Date.now();
      
      let record = this.store.get(identifier);

      if (!record || now > record.resetTime) {
        record = {
          count: 0,
          resetTime: now + windowMs,
        };
        this.store.set(identifier, record);
      }

      record.count++;

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - record.count).toString());
      res.setHeader('X-RateLimit-Reset', new Date(record.resetTime).toISOString());

      if (record.count > maxRequests) {
        logger.warn(`Rate limit exceeded for ${identifier}`);
        res.status(429).json({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil((record.resetTime - now) / 1000),
        });
        return;
      }

      next();
    };
  }

  private getIdentifier(req: Request): string {
    return req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  }

  cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.store.entries()) {
      if (now > record.resetTime) {
        this.store.delete(key);
      }
    }
  }
}

export const rateLimiter = new RateLimiter();

setInterval(() => rateLimiter.cleanup(), 60000);
