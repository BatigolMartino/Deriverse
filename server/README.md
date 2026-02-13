# Deriverse Trading Analytics — API Backend

MVP backend server for the Deriverse Trading Analytics dashboard.

## Quick Start

```bash
cd server
npm install
npm run dev    # starts on http://localhost:3001 with --watch
```

## Security

| Feature | Implementation |
| --- | --- |
| HTTP Headers | `helmet` — XSS, HSTS, Content-Type sniffing protection |
| Rate Limiting | `express-rate-limit` — 100 req/min per IP |
| Input Validation | Custom middleware — whitelist sort fields, length limits, type checks |
| CORS | Restricted to `localhost:5173` |
| Error Handling | Global handler with consistent error format |

## API Endpoints

All responses use envelope format: `{ success: boolean, data: T, meta?: {...} }`

### Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/dashboard/summary` | KPI summary cards (PnL, Win Rate, Volume, Duration) |
| GET | `/api/dashboard/risk-metrics` | Risk metrics (Profit Factor, Sharpe, Drawdown, etc.) |
| GET | `/api/dashboard/pnl-history` | Cumulative PnL chart data |
| GET | `/api/dashboard/drawdown` | Drawdown % history |
| GET | `/api/dashboard/time-performance` | Hourly performance buckets |
| GET | `/api/dashboard/long-short-ratio` | Long vs Short distribution |
| GET | `/api/dashboard/recent-trades` | Last 5 trades |
| GET | `/api/dashboard/fees` | Fee composition & order type performance |

> All dashboard endpoints accept optional `?from=YYYY-MM-DD&to=YYYY-MM-DD` for date filtering.

### Trades

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/trades?search=&sort=&order=&page=&limit=` | Paginated trade list |
| POST | `/api/trades/:id/notes` | Update trade notes |

### Portfolio

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/portfolio` | Portfolio overview, allocation & holdings |

### Analytics

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/analytics/symbol-performance` | PnL by trading symbol |
| GET | `/api/analytics/calendar` | Daily PnL heatmap data |
| GET | `/api/analytics/streaks` | Win/loss streak tracking |
| GET | `/api/analytics/risk-score` | Composite risk score (0–100) with grade |
| GET | `/api/analytics/ai-insights` | AI-generated trading tips |
| GET | `/api/analytics/correlation` | Cross-symbol correlation matrix |

### Export

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/export/trades?format=csv` | CSV download of all trades |

### Wallet

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/wallet/connect` | Simulate wallet connection |
| POST | `/api/wallet/disconnect` | Disconnect wallet |
| GET | `/api/wallet/status` | Connection status |

### Other

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/notifications` | Notification feed |
| GET | `/api/user/settings` | User settings |
| PUT | `/api/user/settings` | Update settings |
| GET | `/health` | Service health check |

## Architecture

```text
server/
├── index.js              # Express app setup, security middleware
├── routes/api.js         # All API route handlers
├── utils/analytics.js    # Core analytics engine (dynamic metrics)
├── middleware/validate.js # Input validation middleware
├── data/
│   ├── trades.js         # Mock trade data (25 trades)
│   ├── portfolio.js      # Mock portfolio data
│   └── charts.js         # Legacy static chart data (unused)
└── README.md
```

## Key Design Decisions

- **All metrics are dynamically computed** from trade data — nothing is hardcoded
- **Envelope response format** for consistent client-side handling
- **Input validation** with whitelisted sort fields to prevent prototype pollution
- **Rate limiting** to protect against abuse
- **CSV export** for data portability
