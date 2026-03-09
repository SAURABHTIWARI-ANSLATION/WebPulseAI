# WebPulse AI Backend

## Setup

```bash
npm install
cp .env.example .env
# Fill in your Firebase credentials in .env
npm run dev
```

## Environment Variables

See `.env.example` for all required variables.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Health check |
| GET | /api/websites | List user websites |
| POST | /api/websites | Add a website |
| DELETE | /api/websites/:id | Remove a website |
| POST | /api/scans | Start a scan |
| GET | /api/scans/:id | Get scan status |
| GET | /api/scans/:id/results | Get scan results |
| GET | /api/issues/:scanId | Get issues for a scan |
| GET | /api/reports/:scanId | Get report for a scan |

## Architecture

```
src/
├── server.js           # Express app entry
├── config/
│   └── firebase.js     # Admin SDK init
├── middleware/
│   ├── auth.js         # Firebase token verification
│   ├── errorHandler.js # Global error handler
│   ├── rateLimiter.js  # Rate limiting
│   └── logger.js       # Request logging
├── routes/             # Route definitions
├── controllers/        # Request handlers
├── services/           # Business logic
├── engines/            # Analysis engines
│   ├── crawler/        # Web crawler
│   ├── seo/            # SEO analyzer
│   ├── performance/    # Performance analyzer
│   ├── security/       # Security scanner
│   ├── ai/             # AI suggestions
│   └── report/         # Report generator
└── workers/
    └── scanWorker.js   # Orchestrates scans
```
