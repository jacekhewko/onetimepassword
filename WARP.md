# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Common commands

- Install dependencies:
  ```bash path=null start=null
  npm install
  ```
- Run in development (auto-restart server on changes to server.js):
  ```bash path=null start=null
  npm run dev
  ```
- Start the server:
  ```bash path=null start=null
  npm start
  ```
- Change port (default 3000):
  ```bash path=null start=null
  PORT=4000 npm start
  ```
- Linting: not configured.
- Tests: not configured.

Quick API smoke test:
```bash path=null start=null
# Create a secret (returns JSON with url)
curl -s -X POST http://localhost:3000/api/secrets \
  -H 'Content-Type: application/json' \
  -d '{"secret":"hello","expiresInMinutes":60}'

# Retrieve a secret (replace <id> with the id from the created url)
curl -s http://localhost:3000/api/secrets/<id>

# Check existence without retrieving
curl -s -I http://localhost:3000/api/secrets/<id>

# Server stats
curl -s http://localhost:3000/api/stats | jq .
```

## Architecture overview

- Runtime and server
  - Node.js (ES modules, see `"type": "module"` in `package.json`), Express app in `server.js`.
  - Middleware: JSON and URL-encoded body parsers; serves static files from `public/`.
  - Routes:
    - POST `/api/secrets` → validate input, create secret via storage, return `{ id, url, expiresInMinutes }`.
    - GET `/api/secrets/:id` → one-time retrieval; returns `{ secret }` and deletes it.
    - HEAD `/api/secrets/:id` → existence check (200 if present, 404 if not).
    - GET `/api/stats` → returns `{ totalSecrets, activeSecrets }`.
    - Frontend: `/` → `public/index.html`; `/secret/:id` → `public/view.html`.

- Secret storage and encryption (`storage.js`)
  - In-memory Map keyed by secret `id`.
  - For each secret: generates random 256-bit key, IV, and encrypts with AES-256-GCM (auth tag stored).
  - Metadata: `{ encrypted, iv, authTag, key, expiresAt }`; one-time semantics by deleting on successful retrieval.
  - Expiration: checked on access and enforced via `setTimeout` to auto-delete; expired or previously accessed secrets are removed.

- Frontend (`public/`)
  - `index.html` + `app.js`: form to submit secret and expiration; calls POST `/api/secrets`, displays shareable URL; includes clipboard helpers and humanized expiration text.
  - `view.html` + `view.js`: on load, fetches GET `/api/secrets/:id`, shows the secret once; includes clipboard copy and error states.
  - `styles.css`: basic styling; no build/bundler—static assets served directly by Express.

## Development notes

- No build step; edit `.js` in `public/` and refresh the browser to see changes. Backend restarts on `server.js` changes with `npm run dev`.
- Environment variables: `PORT` only (see `README.md`).
- Dependencies: `express`; app requires a modern Node runtime (recommended v18+).
