# 🚀 Quick Start Guide

Get up and running with Mock Banking Server in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Basic knowledge of REST APIs

## Step 1: Install

```bash
cd mock-banking-server
npm install
```

## Step 2: Configure

```bash
cp .env.example .env
```

Edit `.env` if needed (defaults work fine for development).

## Step 3: Run

```bash
npm run dev
```

You should see:
```
🚀 Mock Banking Server is running!
📍 URL: http://localhost:3000
📚 API Docs: http://localhost:3000/api/banks
```

## Step 4: Test

Open another terminal and try these commands:

### List all available banks

```bash
curl http://localhost:3000/api/banks | jq
```

### Test HDFC Bank (OAuth2)

```bash
# Get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/hdfc/v1/oauth/token \
  -d "grant_type=client_credentials&client_id=test&client_secret=secret" \
  | jq -r '.access_token')

# Get balance
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/hdfc/v1/accounts/balance | jq
```

### Test ICICI Bank (API Key)

```bash
curl -H "X-API-Key: test-api-key-123" \
  -X POST http://localhost:3000/api/icici/v2/balance/inquiry \
  -H "Content-Type: application/json" \
  -d '{"accountNumber":"1234567890","customerId":"CUST001"}' | jq
```

### Test Generic Bank (JWT)

```bash
# Login
curl -X POST http://localhost:3000/api/generic/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass"}' | jq

# Use the token from response to access other endpoints
```

## Step 5: Create Your Own Bank

1. Copy the example config:
```bash
cp examples/custom-bank-config.yaml configs/banks/mybank.yaml
```

2. Edit `configs/banks/mybank.yaml` with your bank details

3. Reload the server:
```bash
curl -X POST http://localhost:3000/api/reload
```

4. Test your new bank:
```bash
curl http://localhost:3000/api/banks | jq
```

## What's Next?

- 📖 Read the [full documentation](README.md)
- 🔧 Check out [usage examples](examples/usage.md)
- 🐳 Deploy with [Docker](#docker-deployment)
- 🤝 [Contribute](CONTRIBUTING.md) to the project

## Docker Deployment

```bash
# Using Docker
docker build -t mock-banking-server .
docker run -p 3000:3000 -v $(pwd)/configs:/app/configs mock-banking-server

# Using Docker Compose
docker-compose up -d
```

## Troubleshooting

### Port already in use
Change the port in `.env`:
```env
PORT=3001
```

### Config not loading
Check the `CONFIG_DIR` in `.env` points to the right directory:
```env
CONFIG_DIR=./configs/banks
```

### Dependencies issues
```bash
rm -rf node_modules package-lock.json
npm install
```

## Need Help?

- 📖 [Full Documentation](README.md)
- 💬 [GitHub Discussions](https://github.com/yourusername/mock-banking-server/discussions)
- 🐛 [Report Issues](https://github.com/yourusername/mock-banking-server/issues)

Happy mocking! 🎉
