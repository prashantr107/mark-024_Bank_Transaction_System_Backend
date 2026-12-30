# Backend Ledger

A bank transaction ledger system built with Node.js, Express, and MongoDB. Implements double-entry accounting, JWT authentication, idempotent transfers, and immutable ledger entries.....

## Live Demo
Check out the live deployment here: [https://mark-024-bank-transaction-system-backend.onrender.com](https://mark-024-bank-transaction-system-backend.onrender.com)

## Features

- **User registration & login** with bcrypt password hashing and JWT auth
- **Account creation** per user (currency: INR by default, ACTIVE/FROZEN/CLOSED statuses)
- **Money transfers** between accounts with idempotency keys to prevent duplicates
- **System-initial funds** — seed opening balance from a system user
- **Balance derivation** from the ledger (source of truth; never stored denormalized)
- **Immutable ledger** — entries cannot be modified or deleted (enforced via Mongoose pre-hooks)
- **Token blacklisting** on logout; optional system-user middleware role check

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST /api/auth/register` | Register a new user |
| `POST /api/auth/login` | Log in; receives JWT cookie |
| `POST /api/auth/logout` | Blacklist token, clear cookie |
| `POST /api/accounts` | Create an account (authenticated user) |
| `GET /api/accounts` | List user's accounts |
| `GET /api/accounts/balance/:id` | Get balance for an account |
| `POST /api/transactions/` | Transfer between accounts (requires `fromAccount`, `toAccount`, `amount`, `idempotencyKey`) |
| `POST /api/transactions/system/initial-funds` | System user deposits initial funds into an account |

All routes under `/api/auth` and `/api/accounts` / `/api/transactions` are protected by JWT middleware. The `/system/initial-funds` route additionally requires `systemUser: true`.

## Project Structure

```
src/
  app.js          → Express setup, routes, middlewares
  config/db.js    → MongoDB connection
  models/         → user, account, transaction, ledger, tokenBlacklist
  routes/         → auth, account, transaction routes
  controllers/    → request handlers
  middleware/     → auth + systemUser validation
  services/       → email service (nodemailer OAuth2)
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ledger-dev
JWT_SECRET=super-secret-change-me
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-app-password-or-oauth-refresh-token
CLIENT_ID=
CLIENT_SECRET=
REFRESH_TOKEN=
```

3. Start the server:

```bash
npm run dev   # nodemon (development)
npm start     # production
```

The server runs on `http://localhost:3000`.

## Design Notes

- **Double-entry ledger**: Every transfer creates a DEBIT entry on the `fromAccount` and a CREDIT entry on the `toAccount`. Balance is derived from the ledger via aggregation — never stored directly on the account.
- **Idempotency**: The `idempotencyKey` field on `transaction` is unique. Retrying with the same key returns the original transaction status (`COMPLETED`, `PENDING`, `FAILED`, `REVERSED`).
- **Immutable ledger**: Mongoose `pre` hooks throw on any `updateOne`, `deleteOne`, `findOneAndUpdate`, etc. This ensures the ledger is append-only — critical for auditability.
- **Auth**: JWT signed with `JWT_SECRET`; stored in HttpOnly cookie. Logout adds the token to the `tokenBlackList` collection (TTL index auto-expires after 3 days).

## Demo

All core endpoints work without email configured. The only side effect of missing email config is a console log error at startup (`Error connecting to email server`). The banking logic — transfers, balances, idempotency, auth — is fully functional.

## TODO / Known Gaps

- Add request validation schemas (Joi/zod) at controller level
- Write unit / integration test suite
- Add rate limiting, helmet, CORS headers
- Replace email OAuth2 with App Password or proper Cloud Console setup
- Add API documentation (OpenAPI/Swagger)
