# 🏦 Mock Banking Server

A unified, configuration-driven mock banking API server for testing and development. Simulate any bank's API with simple YAML/JSON configuration files.

## ✨ Features

- 🔧 **Configuration-Driven**: Define any bank API using simple YAML/JSON files
- 🔐 **Multiple Auth Types**: OAuth2, JWT, API Key, Basic Auth, mTLS
- 📊 **Smart Mock Data**: Realistic data generation with customizable patterns
- 🚦 **Rate Limiting**: Configurable rate limits per bank
- 💾 **State Management**: Persistent mock state across requests
- ⚡ **Latency Simulation**: Configure response delays
- 🎯 **Error Scenarios**: Simulate failures and edge cases
- 🔄 **Hot Reload**: Update configs without server restart
- 🐳 **Docker Ready**: Easy deployment with Docker

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mock-banking-server.git
cd mock-banking-server

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start the server
npm run dev
```

The server will start at `http://localhost:3000`

### Your First Mock Bank

Create a bank configuration at `configs/banks/mybank.yaml`:

```yaml
bank:
  name: "My Bank"
  code: "MYBANK"
  version: "v1"
  baseUrl: "/api/mybank/v1"

auth:
  type: "apikey"
  apiKeyHeader: "X-API-Key"
  validApiKeys:
    - "test-key-123"

endpoints:
  - path: "/balance"
    method: "GET"
    auth: true
    responseSchema:
      accountNumber: "string"
      balance: "number"
      currency: "string"
    mockData:
      balance:
        min: 1000
        max: 100000
      currency: "INR"
```

Restart the server and access: `http://localhost:3000/api/mybank/v1/balance`

## 📚 API Endpoints

### Meta Endpoints

- `GET /` - Server information
- `GET /health` - Health check
- `GET /api/banks` - List all configured banks and their endpoints
- `POST /api/reload` - Reload configurations
- `POST /api/reset` - Reset mock state

### Bank Endpoints

Each bank's endpoints are defined in their configuration file at the specified `baseUrl`.

## 🔧 Configuration

### Bank Configuration Structure

```yaml
bank:
  name: "Bank Name"
  code: "BANK_CODE"
  version: "v1"
  baseUrl: "/api/path"
  description: "Optional description"

auth:
  type: "oauth2|jwt|apikey|basic|none"
  tokenEndpoint: "/oauth/token"  # for oauth2
  apiKeyHeader: "X-API-Key"      # for apikey
  validApiKeys: []               # for apikey
  tokenExpiry: "1h"

rateLimiting:
  windowMs: 60000
  maxRequests: 100

endpoints:
  - path: "/endpoint"
    method: "GET|POST|PUT|PATCH|DELETE"
    description: "Endpoint description"
    auth: true
    responseSchema:
      field: "type"
    mockData:
      field: value
    successRate: 0.95
    latency:
      min: 100
      max: 500
```

### Data Types

Mock Banking Server supports various data types:

- `string` - Random string
- `number` - Random number
- `boolean` - Random boolean
- `date` - ISO date string
- `email` - Valid email
- `uuid` - UUID v4
- `accountNumber` - Bank account number
- `ifsc` - Indian IFSC code
- `amount` - Monetary amount
- `currency` - Currency code
- `array` - Array of items
- `object` - Nested object

### Mock Data Configuration

```yaml
mockData:
  # Fixed value
  status: "SUCCESS"
  
  # Random in range
  balance:
    min: 1000
    max: 100000
  
  # Sequence
  transactionId:
    type: "sequence"
    prefix: "TXN"
    start: 1000
  
  # Random from array
  accountType:
    values: ["SAVINGS", "CURRENT"]
  
  # Array with schema
  transactions:
    length: 10
    itemSchema:
      id: "uuid"
      amount: "number"
```

## 🔐 Authentication

### OAuth2

```yaml
auth:
  type: "oauth2"
  tokenEndpoint: "/oauth/token"
  tokenExpiry: "1h"
```

Get token:
```bash
curl -X POST http://localhost:3000/api/bank/v1/oauth/token \
  -d "grant_type=client_credentials&client_id=test&client_secret=secret"
```

### API Key

```yaml
auth:
  type: "apikey"
  apiKeyHeader: "X-API-Key"
  validApiKeys:
    - "test-key-123"
```

Use:
```bash
curl http://localhost:3000/api/bank/v1/endpoint \
  -H "X-API-Key: test-key-123"
```

### JWT

```yaml
auth:
  type: "jwt"
  tokenExpiry: "2h"
```

## 📦 Pre-configured Banks

The server comes with three sample configurations:

1. **HDFC Bank** (`/api/hdfc/v1`) - OAuth2 with comprehensive banking APIs
2. **ICICI Bank** (`/api/icici/v2`) - API Key authentication
3. **Generic Bank** (`/api/generic/v1`) - JWT authentication with common APIs

View all endpoints: `GET http://localhost:3000/api/banks`

## 🐳 Docker Deployment

```bash
# Build image
docker build -t mock-banking-server .

# Run container
docker run -p 3000:3000 -v $(pwd)/configs:/app/configs mock-banking-server
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📝 Examples

### Get Account Balance (HDFC)

```bash
# Get token
TOKEN=$(curl -X POST http://localhost:3000/api/hdfc/v1/oauth/token \
  -d "grant_type=client_credentials&client_id=test&client_secret=secret" \
  | jq -r '.access_token')

# Get balance
curl http://localhost:3000/api/hdfc/v1/accounts/balance \
  -H "Authorization: Bearer $TOKEN"
```

### Transfer Funds (ICICI)

```bash
curl -X POST http://localhost:3000/api/icici/v2/payment/imps \
  -H "X-API-Key: test-api-key-123" \
  -H "Content-Type: application/json" \
  -d '{
    "beneficiaryAccount": "1234567890",
    "beneficiaryIFSC": "ICIC0001234",
    "amount": 5000,
    "remitterAccount": "9876543210",
    "remarks": "Payment"
  }'
```

## 🛠️ Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Lint code
npm run lint

# Format code
npm run format
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## 📋 Roadmap

- [ ] GraphQL support
- [ ] SOAP API support
- [ ] Webhook simulation
- [ ] Request/Response logging dashboard
- [ ] OpenAPI/Swagger documentation generator
- [ ] More bank configurations
- [ ] Performance metrics
- [ ] Chaos engineering features

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 💬 Support

- 📖 [Documentation](https://github.com/yourusername/mock-banking-server/wiki)
- 🐛 [Report Bug](https://github.com/yourusername/mock-banking-server/issues)
- 💡 [Request Feature](https://github.com/yourusername/mock-banking-server/issues)

## 🌟 Star History

If you find this project useful, please consider giving it a star ⭐

## 👥 Authors

- Your Name - [@yourhandle](https://github.com/yourhandle)

## 🙏 Acknowledgments

- Inspired by the need for better banking API testing tools
- Thanks to all contributors
