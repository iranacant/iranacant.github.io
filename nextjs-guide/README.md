# Iran Account - Game Account Valuation Platform

This directory contains the production-ready Next.js 15, Prisma (PostgreSQL), and TypeScript architectural templates requested for the "Iran Account" valuation system.

## 📁 Secure Folder Structure

```
iran-account-nextjs/
├── app/
│   ├── layout.tsx                 # Root layout injecting Context Provider & HTML dir flags
│   ├── page.tsx                   # Public Landing & Game Valuation forms (CoD, CoC, eFootball)
│   ├── about/
│   │   └── page.tsx               # Algorithm explanation editorial page
│   ├── contact/
│   │   └── page.tsx               # Support queries Submission
│   ├── admin/
│   │   ├── middleware.ts          # Route protection, security headers (CSP), and Rate Limiting
│   │   ├── page.tsx               # Admin Panel (Manage Multipliers, eFootball manual review, Helpdesk)
│   │   └── login/
│   │       └── page.tsx           # Secured login form
│   └── api/
│       ├── valuation/
│       │   └── route.ts           # Dynamic CoD & CoC valuation calculation using active formulas
│       ├── tickets/
│       │   ├── route.ts           # Customer ticket creation & message append
│       │   └── efootball/
│       │       └── route.ts       # Specialized endpoint handling eFootball screenshot base64 streams
│       └── admin/
│           ├── formulas/
│           │   └── route.ts       # Secure formula update endpoints
│           └── review/
│               └── route.ts       # Admin eFootball screenshot manual valuation pricing tool
├── components/
│   ├── EFootballUpload.tsx        # Specialized squad screenshot uploader with base64 conversion
│   ├── Navbar.tsx                 # Floating sticky header with Theme + Lang Toggle action
│   └── cod-coc-calculators.tsx    # Live estimation slide forms
├── context/
│   └── LanguageThemeContext.tsx   # React context provider managing theme classes & dir values
├── prisma/
│   └── schema.prisma              # PostgreSQL relational DB model
├── .env.example                   # Secure variables blueprint
└── package.json
```

## 🔒 Security Principles Met

1. **Authentication:** Uses secure HTTP-only cookies storing cryptographically signed JWT sessions. Admin authorization logic lives entirely on the server-side, preventing client bypasses.
2. **CSP (Content Security Policy) Headers:** Middleware automatically injects strong security headers (`nosniff`, `DENY` clickjacking protection, strict origin filters, and secure scripts whitelist).
3. **Input Sanitization:** Text inputs undergo severe character escaping to suppress XSS vector execution.
4. **No Sales Pollution:** Entire platform acts as an organic, professional game evaluation service.

## 🚀 How to Run Production NextJS

1. Install Prisma and other dependencies:
   ```bash
   npm install @prisma/client jose zod lucide-react framer-motion tailwindcss
   npm install -D prisma
   ```
2. Configure your PostgreSQL Database URI in `.env.local`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/iran_account"
   ADMIN_EMAIL="jasadra749@gmail.com"
   ADMIN_PASSWORD="sadra551390"
   ADMIN_JWT_SECRET="generate_a_cryptographically_safe_random_hex"
   ```
3. Initialize the Prisma database tables:
   ```bash
   npx prisma db push
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
