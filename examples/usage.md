# Usage Examples

## Basic Setup

```bash
# Install
npm install

# Copy environment
cp .env.example .env

# Start server
npm run dev
```

## Example 1: Get Account Balance (HDFC Bank)

### Step 1: Get OAuth Token

```bash
curl -X POST http://localhost:3000/api/hdfc/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=test&client_secret=secret"
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

### Step 2: Get Balance

```bash
curl http://localhost:3000/api/hdfc/v1/accounts/balance \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Response:
```json
{
  "accountNumber": "HDFC1000000000",
  "accountType": "SAVINGS",
  "balance": 45678.50,
  "availableBalance": 43567.25,
  "currency": "INR",
  "lastUpdated": "2026-01-29T11:30:00.000Z"
}
```

## Example 2: IMPS Transfer (ICICI Bank)

```bash
curl -X POST http://localhost:3000/api/icici/v2/payment/imps \
  -H "X-API-Key: test-api-key-123" \
  -H "Content-Type: application/json" \
  -d '{
    "beneficiaryAccount": "1234567890",
    "beneficiaryIFSC": "ICIC0001234",
    "amount": 5000,
    "remitterAccount": "9876543210",
    "remarks": "Payment for services"
  }'
```

Response:
```json
{
  "status": "SUCCESS",
  "txnRefNumber": "IMPS1",
  "bankRefNumber": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 5000,
  "timestamp": "2026-01-29T11:35:00.000Z",
  "message": "Transaction successful"
}
```

## Example 3: Get Transaction History

```bash
curl -X POST http://localhost:3000/api/icici/v2/transactions/history \
  -H "X-API-Key: test-api-key-123" \
  -H "Content-Type: application/json" \
  -d '{
    "accountNumber": "1234567890",
    "startDate": "2026-01-01",
    "endDate": "2026-01-31",
    "maxRecords": 10
  }'
```

## Example 4: Generic Bank with JWT

### Login

```bash
curl -X POST http://localhost:3000/api/generic/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password"
  }'
```

### Get Accounts

```bash
curl http://localhost:3000/api/generic/v1/accounts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Transfer Money

```bash
curl -X POST http://localhost:3000/api/generic/v1/transfer \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fromAccountId": "account-id-here",
    "toAccountNumber": "9876543210",
    "amount": 1000,
    "description": "Payment"
  }'
```

## Example 5: Using with Postman

1. Import the collection (coming soon)
2. Set environment variables:
   - `BASE_URL`: http://localhost:3000
   - `API_KEY`: test-api-key-123
3. Run the requests

## Example 6: Using with JavaScript/Node.js

```javascript
const axios = require('axios');

// Get HDFC balance
async function getBalance() {
  // Get token
  const tokenResponse = await axios.post(
    'http://localhost:3000/api/hdfc/v1/oauth/token',
    'grant_type=client_credentials&client_id=test&client_secret=secret',
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  const token = tokenResponse.data.access_token;

  // Get balance
  const balanceResponse = await axios.get(
    'http://localhost:3000/api/hdfc/v1/accounts/balance',
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  console.log(balanceResponse.data);
}

getBalance();
```

## Example 7: Using with Python

```python
import requests

# ICICI Bank example
BASE_URL = 'http://localhost:3000'
API_KEY = 'test-api-key-123'

headers = {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json'
}

# Get balance
response = requests.post(
    f'{BASE_URL}/api/icici/v2/balance/inquiry',
    headers=headers,
    json={
        'accountNumber': '1234567890',
        'customerId': 'CUST001'
    }
)

print(response.json())
```

## Example 8: Testing Error Scenarios

Some endpoints have success rates < 100% to simulate failures:

```bash
# This might fail randomly based on successRate
curl -X POST http://localhost:3000/api/hdfc/v1/transfer/fund \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fromAccount": "1234567890",
    "toAccount": "0987654321",
    "amount": 5000,
    "remarks": "Test"
  }'
```

## Example 9: Rate Limiting Test

```bash
# Send multiple requests quickly
for i in {1..150}; do
  curl http://localhost:3000/api/hdfc/v1/accounts/balance \
    -H "Authorization: Bearer YOUR_TOKEN"
done
```

After 100 requests in 60 seconds, you'll get:
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again later.",
  "retryAfter": 45
}
```

## Example 10: Hot Reload Configuration

```bash
# Modify a config file, then reload
curl -X POST http://localhost:3000/api/reload
```

Response:
```json
{
  "message": "Configurations reloaded successfully",
  "count": 3
}
```

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=debug
JWT_SECRET=your-secret-key
JWT_EXPIRY=1h
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
CONFIG_DIR=./configs/banks
```
