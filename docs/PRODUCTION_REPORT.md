# Iran Account — Production Transformation Report

Generated: 2026-07-20

## Executive Summary

This phase transforms the demo **Iran Account (Iran Caliber)** platform from hardcoded JSON seed data into a production-oriented architecture with:

- Empty transactional database (no fake users/tickets/deals)
- **bcrypt** password hashing
- **Prisma + PostgreSQL** schema (30+ entities)
- Frontend API client layer
- Role-based admin checks (no hardcoded super-admin email)
- Live homepage feed from `/api/tickets`

The UI layout and styling were **not changed** — only data sources and backend foundations.

---

## Architecture

```
iran-account/
├── prisma/
│   ├── schema.prisma      # Full PostgreSQL schema
│   └── seed.ts            # Roles, formulas, games, site settings, super admin
├── server/
│   ├── db/
│   │   ├── client.ts      # Prisma client + bcrypt helpers
│   │   └── json-store.ts  # Clean JSON fallback (no demo data)
│   └── middleware/
│       └── auth.middleware.ts
├── src/
│   ├── lib/
│   │   ├── api-client.ts  # Authenticated fetch wrapper
│   │   └── auth.ts        # isAdminRole helpers
│   └── components/        # UI unchanged; mocks removed
├── server.ts              # Express API (~80 routes)
└── database.json          # Dev fallback persistence (empty transactional data)
```

### Runtime modes

| Mode | When | Persistence |
|------|------|-------------|
| JSON dev | No `DATABASE_URL` | `database.json` |
| PostgreSQL | `DATABASE_URL` set | Prisma ORM |

> Route handlers in `server.ts` still use JSON store by default. Prisma schema + seed are ready; incremental migration of each route to Prisma repositories is the next phase.

---

## ER Diagram (Mermaid)

```mermaid
erDiagram
    Role ||--o{ User : assigns
    Role ||--o{ RolePermission : has
    Permission ||--o{ RolePermission : grants
    User ||--o{ Session : has
    User ||--o{ Ticket : creates
    User ||--o{ EscrowCase : owns
    Ticket ||--o{ TicketMessage : contains
    EscrowCase ||--o{ CaseMessage : contains
    Deal ||--o{ DealMessage : has
    MarketplaceListing ||--o{ PriceHistoryEntry : tracks
```

---

## Database Tables (Prisma)

| Table | Purpose |
|-------|---------|
| `Role`, `Permission`, `RolePermission` | RBAC |
| `User` | Accounts, wallet, KYC |
| `Session`, `RefreshToken`, `OtpCode` | Auth |
| `Ticket`, `TicketMessage` | Valuation & support |
| `EscrowCase` + related | Escrow workflow |
| `Deal`, `MarketplaceListing` | Trading |
| `Payment`, `WalletTransaction`, `Order` | Finance |
| `Game`, `ValuationFormula`, `SiteSetting` | Config |
| `AuditLog`, `SystemError`, `FileUpload` | System |

---

## Removed Demo / Mock Data

| Location | Removed |
|----------|---------|
| `server.ts` | Fake users, tickets T-9842, marketplace ACC-101, deal DEAL-501 |
| `database.json` | All demo records |
| `src/data.ts` | Demo tickets |
| `Home.tsx` | Hardcoded liveFeed |
| `App.tsx` | tahazamani64 fallbacks |
| `Dashboards.tsx` | Mock terminal logs, fake users |
| `AdminPanel.tsx` | Hardcoded payments |
| `EscrowCaseView.tsx` | sample-voice.mp3 |

---

## Setup

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

---

## Remaining Tasks

1. Migrate all `server.ts` routes to Prisma
2. Next.js 15 App Router (optional)
3. `POST /api/valuations/appraise`
4. Admin analytics from `/api/admin/stats`
5. JWT httpOnly cookies
6. Rate limiting + CSRF on admin routes
