# Fintech Backend Assessment

Node.js/TypeScript backend assessment featuring an idempotent wallet transfer system and a precise interest accumulator.

## Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript (strict mode)
- **Framework**: Express
- **Database**: PostgreSQL (production), SQLite (testing)
- **ORM**: Sequelize
- **Testing**: Jest
- **Precision Math**: Decimal.js

## Services

### Wallet Service (Port 3001)
Handles secure money transfers with idempotency and race condition protection.

**Key Features:**
- Idempotent transfers using unique request keys
- Optimistic locking prevents double-spending
- Transaction state tracking (PENDING → COMPLETED/FAILED)
- Double-entry ledger for audit trail
- Atomic database transactions

**Technical Highlights:**
- Version field on wallets for optimistic locking
- Unique constraint on idempotency keys
- Database-level row locking during transfers
- Comprehensive error handling

### Interest Service (Port 3002)
Calculates daily interest with mathematical precision.

**Key Features:**
- 27.5% annual interest rate
- Precise decimal math (no floating-point errors)
- Leap year support (365/366 days)
- Idempotent daily accrual
- Historical interest tracking

**Technical Highlights:**
- Uses Decimal.js for arbitrary-precision arithmetic
- Unique constraint on (account_id, accrual_date)
- Immutable accrual records

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (for production use)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Create environment files
cp wallet_service/.env.example wallet_service/.env
cp interest_service/.env.example interest_service/.env
```

### Database Setup (Optional - for production)

The project uses SQLite for testing automatically. For production use with PostgreSQL:

```bash
# Create databases
createdb wallet_db
createdb interest_db

# Update .env files with your PostgreSQL connection strings

# Run migrations
cd wallet_service && npx sequelize-cli db:migrate
cd ../interest_service && npx sequelize-cli db:migrate
```

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific service tests
npm test -- wallet_service
npm test -- interest_service
```

**Test Coverage**: All services have 80%+ coverage threshold.

## Running Services

```bash
# Wallet service (development)
npm run wallet:dev

# Interest service (development)
npm run interest:dev
```

## API Documentation

### Wallet Service

#### POST /api/transfer

Transfer funds between wallets with idempotency.

**Request:**
```json
{
  "idempotencyKey": "unique-request-id-12345",
  "sourceWalletId": 1,
  "destinationWalletId": 2,
  "amount": "100.50"
}
```

**Response (Success):**
```json
{
  "transactionId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "COMPLETED",
  "amount": "100.50"
}
```

**Response (Duplicate Request):**
Returns the same transaction ID and status as the original request.

**Error Responses:**
- `400`: Missing required fields
- `500`: Insufficient funds, wallet not found, or concurrent modification

## Architecture Notes

### Idempotency Implementation
- Client generates unique key per request
- Server checks for existing transaction before processing
- Duplicate requests return original result
- Safe for retries after network failures

### Race Condition Prevention
- Optimistic locking via version fields
- Database row-level locking during transfers
- Transaction isolation prevents dirty reads
- Concurrent transfers to same wallet are serialized

### Decimal Precision
- All monetary amounts stored as DECIMAL(20, 2)
- Interest calculations use Decimal.js (10 decimal places)
- No floating-point arithmetic in financial calculations
- Proper rounding at display time

### Testing Strategy
- Unit tests for business logic
- Integration tests for database operations
- SQLite in-memory for fast test execution
- Comprehensive edge case coverage

## Project Structure

```
├── wallet_service/
│   ├── src/
│   │   ├── models/          # Sequelize models
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API endpoints
│   │   ├── config/          # Database config
│   │   └── __tests__/       # Test files
│   └── migrations/          # Database migrations
│
├── interest_service/
│   ├── src/
│   │   ├── models/
│   │   ├── services/
│   │   └── __tests__/
│   └── migrations/
│
└── package.json             # Root workspace config
```

## Development Notes

- TypeScript strict mode enabled
- ESLint configured to prevent `any` usage
- Prettier for code formatting
- Git hooks for pre-commit linting (optional)

## Submission

This project demonstrates:
1. ✅ Idempotent wallet transfers with race condition handling
2. ✅ Precise interest calculations with leap year support
3. ✅ Comprehensive test coverage (27 tests passing)
4. ✅ Production-ready error handling
5. ✅ Clean, maintainable TypeScript code
