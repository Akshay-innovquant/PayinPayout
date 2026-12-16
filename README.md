# LedgerLab API

Interactive API documentation + mock payin/payout gateway  
(Next.js App Router · Turbopack · MongoDB · Bearer auth)

## Setup

```bash
cp .env.example .env.local
# set MONGODB_URI and API_BEARER_TOKEN
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000)

Docs are **page-based** — use the sidebar to navigate:

- `/` Overview
- `/authentication`
- `/status-codes`
- `/callbacks`
- `/payin/create` · `/payin/list` · `/payin/get`
- `/payout/create` · `/payout/list`

1. Paste your `API_BEARER_TOKEN` in the auth bar
2. Open an endpoint page from the sidebar
3. Click **Send request** to run it live

## Auth

```http
Authorization: Bearer <API_BEARER_TOKEN>
```

All `/api/*` routes are private. Missing/invalid token → **401**.

## Status codes via `outCome`

| Code | Trigger |
|------|---------|
| 200 | `outCome: "success"` |
| 400 | `outCome: "failed"` / `"bad_request"` / invalid body |
| 401 | Missing/invalid Bearer token |
| 404 | `outCome: "not_found"` / `"expire"` (payin) |
| 500 | `outCome: "server_error"` |
