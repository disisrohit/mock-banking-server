# Project Structure

```
mock-banking-server/
├── .github/
│   ├── workflows/
│   │   └── ci.yml                    # GitHub Actions CI/CD
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md
├── configs/
│   └── banks/
│       ├── hdfc.yaml                 # HDFC Bank configuration
│       ├── icici.yaml                # ICICI Bank configuration
│       └── generic.yaml              # Generic bank template
├── examples/
│   ├── usage.md                      # Usage examples
│   └── custom-bank-config.yaml       # Template for custom banks
├── src/
│   ├── core/
│   │   ├── configLoader.ts           # Loads bank configurations
│   │   ├── mockEngine.ts             # Mock response generator
│   │   └── router.ts                 # Dynamic route registration
│   ├── middleware/
│   │   ├── auth.middleware.ts        # Authentication handlers
│   │   └── rateLimiter.middleware.ts # Rate limiting
│   ├── types/
│   │   └── config.types.ts           # TypeScript interfaces
│   ├── utils/
│   │   ├── dataGenerator.ts          # Mock data generation
│   │   └── logger.ts                 # Winston logger
│   └── index.ts                      # Main server entry
├── .dockerignore
├── .env.example                      # Environment template
├── .eslintrc.json                    # ESLint configuration
├── .gitignore
├── .prettierrc                       # Prettier configuration
├── CHANGELOG.md                      # Version history
├── CONTRIBUTING.md                   # Contribution guidelines
├── Dockerfile                        # Docker build config
├── docker-compose.yml                # Docker Compose setup
├── jest.config.js                    # Jest test configuration
├── LICENSE                           # MIT License
├── package.json                      # Dependencies & scripts
├── PROJECT_STRUCTURE.md              # This file
├── QUICK_START.md                    # Quick start guide
├── README.md                         # Main documentation
└── tsconfig.json                     # TypeScript config
```

## Key Components

### Core Components

#### `src/index.ts`
Main Express server that:
- Loads bank configurations
- Sets up routes dynamically
- Provides meta endpoints
- Handles errors

#### `src/core/configLoader.ts`
Loads and manages bank configurations from YAML/JSON files:
- Scans config directory
- Parses configurations
- Hot reload support
- Config validation

#### `src/core/mockEngine.ts`
Generates mock responses based on endpoint configurations:
- Schema-based data generation
- Latency simulation
- Error scenarios
- Success rate handling

#### `src/core/router.ts`
Dynamically creates Express routes from bank configurations:
- Route registration
- Middleware chaining
- OAuth2 token endpoints
- Method routing

### Middleware

#### `src/middleware/auth.middleware.ts`
Handles multiple authentication types:
- JWT validation
- OAuth2 token verification
- API Key validation
- Basic Auth
- Token generation

#### `src/middleware/rateLimiter.middleware.ts`
Rate limiting per client:
- IP-based tracking
- Configurable limits
- Standard rate limit headers
- Automatic cleanup

### Utilities

#### `src/utils/dataGenerator.ts`
Smart mock data generation:
- Schema-based generation
- Custom data types (account numbers, IFSC codes, etc.)
- Sequence generators
- Random data from ranges/enums

#### `src/utils/logger.ts`
Winston-based logging:
- Configurable log levels
- File and console output
- JSON formatting
- Error tracking

## Configuration System

### Bank Configuration Schema

Each bank config (YAML/JSON) defines:
- Bank metadata (name, code, version, baseUrl)
- Authentication requirements
- Rate limiting rules
- Endpoint definitions with:
  - HTTP method and path
  - Request/response schemas
  - Mock data rules
  - Latency ranges
  - Success rates

### Data Types

Supported schema types:
- Primitives: string, number, boolean
- Special: date, email, uuid, phone
- Banking: accountNumber, ifsc, amount, currency
- Complex: object, array (with nested schemas)
- Enums: predefined value lists

### Mock Data Strategies

- **Fixed**: Static values
- **Random**: Values within ranges
- **Sequence**: Auto-incrementing with prefix
- **Enum**: Random from list
- **Generator**: Special generators (uuid, faker, etc.)

## API Flow

1. Request arrives → Express middleware chain
2. Rate limiter checks request count
3. Auth middleware validates credentials
4. Router matches endpoint configuration
5. Mock engine generates response
6. Latency simulation (if configured)
7. Response sent with proper headers

## Authentication Flow

### OAuth2
1. Client requests token from `/oauth/token`
2. Server generates JWT with bank context
3. Client uses token in Authorization header
4. Server validates token for protected endpoints

### API Key
1. Client includes key in configured header
2. Server validates against list of valid keys
3. Access granted/denied

### JWT
1. Client authenticates via login endpoint
2. Server issues JWT
3. Client includes in Authorization: Bearer
4. Server validates JWT signature

## Error Handling

- Configuration errors logged at startup
- Runtime errors caught and logged
- Proper HTTP status codes
- Detailed error messages in development
- Generic messages in production

## State Management

The mock engine maintains:
- Account data (generated per request)
- Transaction history (sequence tracking)
- Token registry (for validation)
- Sequence counters (for ID generation)

State can be reset via `/api/reset` endpoint.

## Extensibility

### Adding a New Bank
1. Create YAML file in `configs/banks/`
2. Define bank metadata and endpoints
3. Reload configs or restart server

### Adding Custom Data Types
1. Extend `dataGenerator.ts`
2. Add new case in `generateByType()`
3. Use in endpoint schemas

### Adding Authentication Types
1. Extend `AuthConfig` type
2. Implement in `auth.middleware.ts`
3. Use in bank configs

### Adding Middleware
1. Create in `src/middleware/`
2. Register in router or main app
3. Configure per bank if needed

## Development Workflow

1. Make changes to source files
2. `npm run dev` watches and recompiles
3. Server auto-restarts on changes
4. Test endpoints with curl/Postman
5. Run tests: `npm test`
6. Lint code: `npm run lint`
7. Format: `npm run format`

## Production Deployment

### Node.js
```bash
npm run build
NODE_ENV=production npm start
```

### Docker
```bash
docker build -t mock-banking-server .
docker run -p 3000:3000 mock-banking-server
```

### Docker Compose
```bash
docker-compose up -d
```

## Testing Strategy

- Unit tests for utilities (data generator, logger)
- Integration tests for middleware (auth, rate limiter)
- API tests for endpoints
- Configuration validation tests

## Performance Considerations

- Configs loaded once at startup (hot reload optional)
- In-memory rate limiting (fast lookups)
- Efficient route matching via Express
- Async operations for I/O
- Cleanup routines for state management

## Security Notes

- JWT secrets should be strong in production
- API keys should be rotated regularly
- HTTPS recommended for production
- CORS configured as needed
- Helmet.js for security headers
- Input validation on requests
- No sensitive data in logs (production)

## Monitoring

Logs include:
- Request/response details
- Authentication events
- Rate limit violations
- Configuration changes
- Errors with stack traces

Health check endpoint: `GET /health`
