# ایران اکانت (Iran Account)

Persian RTL marketplace for gaming accounts: account valuation, escrow/middleman cases, chat, wallet and admin panel.

- **Frontend:** React 19 + Vite + Tailwind 4 (`src/`)
- **Backend:** Laravel 12 (PHP 8.4) in `backend/`
- **Data:** `database.json` in the project root (same JSON schema as before; all existing data is kept)

## Run Locally

**Prerequisites:** Node.js 22+ and PHP >= 8.2 with the `openssl`, `curl`, `mbstring`, `fileinfo`, `zip` and `pdo_sqlite` extensions.
Composer is only needed to reinstall backend packages. A portable PHP 8.4 is already installed in `backend/.php` and the npm scripts pick it up automatically (set `PHP_BIN` to use another PHP).

1. `npm install`
2. Put the runtime keys in `backend/.env` (see `backend/.env.example`): `AI_API_KEY`, `AI_MODEL`, `AI_API_BASE` and optionally `GOOGLE_CLIENT_ID`.
3. Development (Laravel API on port 8000 + Vite on port 3000; `/api` and `/uploads` are proxied to Laravel):
   `npm run dev` → http://127.0.0.1:3000
4. Production-like single server:
   `npm run build` (builds the React app and copies it into `backend/public`)
   `npm start` → Laravel serves both the SPA and the API on http://127.0.0.1:3000

Other scripts: `npm run backend` (Laravel only, port 8000), `npm run lint` (TypeScript check).

The old Node/Express backend (`server.ts`, `server/`) is kept for reference but is no longer used by the npm scripts.
All API routes are defined in `backend/routes/api.php` and ported with the same paths, payloads and responses.
