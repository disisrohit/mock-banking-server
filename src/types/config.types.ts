export interface BankConfig {
  bank: BankInfo;
  auth?: AuthConfig;
  endpoints: EndpointConfig[];
  webhooks?: WebhookConfig[];
  rateLimiting?: RateLimitConfig;
  errors?: ErrorScenario[];
}

export interface BankInfo {
  name: string;
  code: string;
  version: string;
  baseUrl: string;
  description?: string;
}

export interface AuthConfig {
  type: 'oauth2' | 'jwt' | 'apikey' | 'basic' | 'mtls' | 'none';
  tokenEndpoint?: string;
  authHeader?: string;
  apiKeyHeader?: string;
  validApiKeys?: string[];
  tokenExpiry?: string;
}

export interface EndpointConfig {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  description?: string;
  auth: boolean;
  requestSchema?: SchemaField;
  responseSchema: SchemaField;
  mockData?: MockDataConfig;
  successRate?: number;
  latency?: LatencyConfig;
  headers?: Record<string, string>;
}

export interface SchemaField {
  [key: string]: SchemaFieldType | SchemaField;
}

export type SchemaFieldType = 
  | 'string' 
  | 'number' 
  | 'boolean' 
  | 'date' 
  | 'email' 
  | 'uuid' 
  | 'array' 
  | 'object'
  | { type: string; enum?: any[]; pattern?: string; min?: number; max?: number };

export interface MockDataConfig {
  [key: string]: MockFieldConfig | any;
}

export interface MockFieldConfig {
  type?: 'random' | 'sequence' | 'fixed' | 'function';
  min?: number;
  max?: number;
  values?: any[];
  format?: string;
  generator?: string;
}

export interface LatencyConfig {
  min: number;
  max: number;
}

export interface WebhookConfig {
  event: string;
  url: string;
  method: 'POST' | 'PUT';
  headers?: Record<string, string>;
  payload?: any;
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface ErrorScenario {
  name: string;
  trigger: string;
  statusCode: number;
  message: string;
  probability?: number;
}

export interface MockState {
  accounts: Map<string, any>;
  transactions: Map<string, any>;
  tokens: Map<string, TokenData>;
}

export interface TokenData {
  token: string;
  expiresAt: number;
  userId?: string;
}
