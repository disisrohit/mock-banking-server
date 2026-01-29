import { Request, Response } from 'express';
import { BankConfig, EndpointConfig, MockState } from '../types/config.types';
import { dataGenerator } from '../utils/dataGenerator';
import { logger } from '../utils/logger';

export class MockEngine {
  private state: MockState = {
    accounts: new Map(),
    transactions: new Map(),
    tokens: new Map(),
  };

  async handleRequest(
    req: Request,
    res: Response,
    endpoint: EndpointConfig,
    bankConfig: BankConfig
  ): Promise<void> {
    try {
      await this.simulateLatency(endpoint);

      if (!this.shouldSucceed(endpoint)) {
        return this.handleError(res, endpoint);
      }

      const mockResponse = this.generateResponse(endpoint, req);
      
      if (endpoint.headers) {
        Object.entries(endpoint.headers).forEach(([key, value]) => {
          res.setHeader(key, value);
        });
      }

      logger.info(`Mock response for ${endpoint.method} ${endpoint.path}`, {
        bank: bankConfig.bank.code,
      });

      res.status(200).json(mockResponse);
    } catch (error) {
      logger.error('Mock engine error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to generate mock response',
      });
    }
  }

  private generateResponse(endpoint: EndpointConfig, req: Request): any {
    const response = dataGenerator.generateFromSchema(
      endpoint.responseSchema,
      endpoint.mockData
    );

    if (req.query) {
      Object.keys(req.query).forEach(key => {
        if (response[key] === undefined && req.query[key]) {
          response[key] = req.query[key];
        }
      });
    }

    return response;
  }

  private async simulateLatency(endpoint: EndpointConfig): Promise<void> {
    if (endpoint.latency) {
      const delay = this.randomBetween(
        endpoint.latency.min,
        endpoint.latency.max
      );
      await this.sleep(delay);
    }
  }

  private shouldSucceed(endpoint: EndpointConfig): boolean {
    const successRate = endpoint.successRate !== undefined ? endpoint.successRate : 1.0;
    return Math.random() <= successRate;
  }

  private handleError(res: Response, endpoint: EndpointConfig): void {
    const errorScenarios = [
      { status: 400, message: 'Bad Request' },
      { status: 500, message: 'Internal Server Error' },
      { status: 503, message: 'Service Unavailable' },
      { status: 504, message: 'Gateway Timeout' },
    ];

    const error = errorScenarios[Math.floor(Math.random() * errorScenarios.length)];
    
    res.status(error.status).json({
      error: error.message,
      message: 'Mock error scenario triggered',
      path: endpoint.path,
    });
  }

  private randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getState(): MockState {
    return this.state;
  }

  resetState(): void {
    this.state = {
      accounts: new Map(),
      transactions: new Map(),
      tokens: new Map(),
    };
    logger.info('Mock state reset');
  }
}

export const mockEngine = new MockEngine();
