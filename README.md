# Fintech Backend Assessment

Node.js/TypeScript backend assessment featuring an idempotent wallet transfer system and a precise interest accumulator.

## Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Cache**: Redis
- **Testing**: Jest

## Services

### Wallet Service
Handles secure money transfers with idempotency and race condition protection.

**Key Features:**
- Idempotent transfers using unique request keys
- Optimistic locking prevents double-spending
- Transaction state tracking (PENDING → COMPLETED)
- Double-entry ledger for audit trail

### Interest Service
Calculates daily interest with mathematical precision.

**Key Features:**
- 27.5% annual interest rate
- Precise decimal math (no floating-point errors)
- Leap year support (365/366 days)
- Idempotent daily accrual

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 7+

### Installation

```bash
npm install
```

### Database Setup

```bash
# Create databases
createdb wallet_db
createdb interest_db

# Run migrations
cd wallet_service && npx sequelize-cli db:migrate
cd ../interest_service && npx sequelize-cli db:migrate
```

### Environment Variables

Create `.env` files in each service directory:

**wallet_service/.env:**
```
DATABASE_URL=postgresql://localhost:5432/wallet_db
REDIS_URL=redis://localhost:6379
PORT=3001
```

**interest_service/.env:**
```
DATABASE_URL=postgresql://localhost:5432/interest_db
PORT=3002
```

## Running Services

```bash
# Wallet service
npm run wallet:dev

# Interest service
npm run interest:dev
```

## Testing

```bash
# Run all tests
npm test

# With coverage
npm test:coverage
```

## API Documentation

### Wallet Service

**POST /transfer**

Transfer funds between wallets with idempotency.

```json
{
  "idempotencyKey": "unique-request-id",
  "sourceWalletId": 1,
  "destinationWalletId": 2,
  "amount": "100.50"
}
```

Response:
```json
{
  "transactionId": "uuid",
  "status": "COMPLETED",
  "amount": "100.50"
}
```

## Architecture Notes

- Optimistic locking via version fields prevents race conditions
- Idempotency keys ensure duplicate requests are safe
- Transaction logs track state transitions for debugging
- Decimal.js library ensures precise financial calculations
