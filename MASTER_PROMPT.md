# MASTER PROMPT: THE ARCHITECTURAL COMPENDIUM FOR IRAN ACCOUNT (IRAN CALIBER)

> **IMPORTANT: SYSTEM DIRECTIVE FOR FUTURE DEVELOPMENT SESSIONS**
> This document is the absolute blueprint and "Master Prompt" for the **Iran Account** (Iran Caliber) platform. All subsequent iterations, AI generations, and engineering sessions must adhere strictly to the structures, rules, schemas, and specifications outlined herein. 
> 
> **THE ANTI-REGRESSION CLAUSE (GOLDEN RULE):**
> Under no circumstances shall any existing feature, UI screen, menu item, form input, database table, API endpoint, or logical component be deleted, simplified, or reverted unless the user explicitly commands it in writing. Every change must build upon and enrich the existing platform, maintaining visual and functional integrity.

---

## SECTION 1: SYSTEM OVERVIEW & PRODUCT DESIGN

### 1.1 Product Vision
**Iran Account** (Iran Caliber) is a premium, high-trust digital escrow, automated game asset appraisal (valuation), and transactional middleman platform designed primarily for digital assets and premium game accounts (including *Call of Duty: Mobile*, *Clash of Clans*, and *eFootball*).

### 1.2 User Experience & Aesthetic Identity
- **Mood**: High-contrast, elite, futuristic dark mode (Deep Slate and Obsidian backgrounds `#030712`, with rich amethyst/purple `#8b5cf6` and emerald `#10b981` accents) blended with an optional, high-contrast light theme.
- **Architectural Honesty**: Zero "AI Slop" or mock decoration in margins. All text must be literal and human-readable. Do not include simulated system logs (like `CORE_NODE_ONLINE` or `PORT: 3000`) in the visual margins of the app unless they are active, functional debug elements inside the dedicated Monitoring/SQL tabs.
- **Typography**: Clean display typography using **Space Grotesk** or **Outfit** for headings, **Inter** for standard user-facing text, and **JetBrains Mono** or **Fira Code** for transactional ledgers, SQL commands, and telemetry indicators.
- **Interactive Feedbacks**: Touch targets must be at least **44px** in size. Staggered entrance animations (via `motion/react`) for cards and route changes.

### 1.3 Routing and Workspace Boundaries
- **User Space (`/`)**: A sleek, consumer-focused SPA with a dedicated navbar, interactive valuation cards, and a dashboard for checking individual user ticket/appraisal status.
- **Admin Workspace (`/admin`)**: A completely decoupled, secure, professional administration workspace with its own distinct sidebar layout, access-control gate, live telemetry charts, and an interactive database SQL terminal. The user must never see admin menus, and admins must operate in a highly structured, role-restricted environment.

---

## SECTION 2: DATA ARCHITECTURE & SCHEMAS

### 2.1 Database Specification (`database.json`)
The application persists all data inside a synchronized JSON-based database (`database.json`). This file represents a relational schema inside a document store, fully normalizing entity models.

```json
{
  "users": [
    {
      "email": "string (lowercase, primary key)",
      "password": "string (sha256 hashed)",
      "role": "USER | ADMIN | Support | Moderator | Finance | Content Manager",
      "username": "string",
      "mobile": "string",
      "walletBalance": "number",
      "status": "Active | Suspended | Banned",
      "isBanned": "boolean",
      "kycStatus": "Not_Started | Pending | Verified | Rejected",
      "kycDetails": {
        "nationalId": "string",
        "fullName": "string",
        "phone": "string",
        "documentUrl": "string"
      },
      "notes": "string",
      "orders": "array of order objects",
      "notifications": [
        {
          "id": "string",
          "text": "string",
          "type": "info | success | warn | error",
          "read": "boolean",
          "date": "string (YYYY-MM-DD HH:MM)"
        }
      ],
      "avatar": "string",
      "wishlist": "array of game asset IDs",
      "is2FAEnabled": "boolean",
      "securityLogs": [
        {
          "id": "string",
          "ip": "string",
          "device": "string",
          "date": "string",
          "action": "string",
          "status": "string"
        }
      ],
      "connectedDevices": [
        {
          "os": "string",
          "browser": "string",
          "lastIp": "string",
          "lastActive": "string"
        }
      ]
    }
  ],
  "deals": [
    {
      "id": "string (deal-XXX)",
      "buyerEmail": "string",
      "sellerEmail": "string",
      "assetType": "string",
      "priceUsd": "number",
      "commissionUsd": "number",
      "status": "Pending | Under_Review | Paid | Delivered | Completed | Disputed",
      "timeline": [
        {
          "status": "string",
          "date": "string",
          "title": "string (Farsi)",
          "titleEn": "string (English)"
        }
      ],
      "createdAt": "string"
    }
  ],
  "tickets": [
    {
      "id": "string (tkt-XXX)",
      "userEmail": "string",
      "type": "Support | Valuation | Escrow | Appointment",
      "game": "COD Mobile | Clash of Clans | eFootball | General Support",
      "status": "Open | In_Progress | Reviewed | Closed",
      "specs": {
        "level": "number",
        "legendarySkins": "number",
        "mythicSkins": "number",
        "townHall": "number",
        "heroLevels": "number",
        "isDamascusUnlocked": "boolean",
        "efootballCoins": "number",
        "efootballEpicPlayers": "number"
      },
      "assessedValueUsd": "number | null",
      "appraisalComment": "string | null",
      "appraisedBy": "string | null",
      "screenshotUrl": "string | null",
      "messages": [
        {
          "sender": "user | admin",
          "text": "string",
          "createdAt": "string",
          "fileUrl": "string | null"
        }
      ],
      "createdAt": "string"
    }
  ],
  "formulas": {
    "codLevelMultiplier": "number",
    "codMythicMultiplier": "number",
    "codLegendaryMultiplier": "number",
    "codEpicMultiplier": "number",
    "codBpMultiplier": "number",
    "codDamascusBonus": "number",
    "cocThBasePrice_14": "number",
    "cocThBasePrice_15": "number",
    "cocThBasePrice_16": "number",
    "cocHeroMultiplier": "number",
    "cocWallMultiplier": "number",
    "commissionPercentage": "number",
    "minFeeUsd": "number",
    "secureTradeGuaranteeFeeUsd": "number",
    "baseDollarRateToman": "number"
  },
  "systemLogs": [
    {
      "id": "string",
      "timestamp": "string",
      "email": "string",
      "action": "string",
      "details": "string"
    }
  ],
  "chatMessages": [
    {
      "id": "string",
      "sender": "string",
      "receiver": "string",
      "text": "string",
      "fileUrl": "string | null",
      "timestamp": "string",
      "read": "boolean"
    }
  ],
  "faq": [
    {
      "id": "string",
      "questionFa": "string",
      "questionEn": "string",
      "answerFa": "string",
      "answerEn": "string"
    }
  ],
  "banners": [
    {
      "id": "string",
      "titleFa": "string",
      "titleEn": "string",
      "subtitleFa": "string",
      "subtitleEn": "string",
      "imageUrl": "string",
      "link": "string"
    }
  ]
}
```

---

## SECTION 3: ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

To enforce secure operations across both backend APIs and frontend routes, the system mandates a strict RBAC policy. Below are the access rights defined for each role:

| UI Module / Endpoint | Super Admin | Admin | Support | Moderator | Finance | Content Mgr | USER |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **🏠 Dashboard** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✕ |
| **👤 Users (View/Edit)** | ✓ | ✓ | ✕ | ✓ | ✕ | ✕ | ✕ |
| **👤 Users (Ban/Delete)** | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **👮 Admins Management** | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **🛡 Roles & Permissions**| ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **💬 Support Live Chats** | ✓ | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ |
| **🎫 User Tickets Queue** | ✓ | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ |
| **📋 Appraisal Tickets** | ✓ | ✓ | ✕ | ✓ | ✓ | ✕ | ✕ |
| **📁 Media Manager** | ✓ | ✓ | ✓ | ✕ | ✕ | ✓ | ✕ |
| **🎮 Game Configs** | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **📰 CMS & Banners** | ✓ | ✓ | ✕ | ✕ | ✕ | ✓ | ✕ |
| **📊 Reports & Stats** | ✓ | ✓ | ✕ | ✕ | ✓ | ✕ | ✕ |
| **📡 Telemetry Live** | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **📝 System Logs CLI** | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **🗄 DB Backup** | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **⚙ Global Settings** | ✓ | ✓ | ✕ | ✕ | ✓ | ✕ | ✕ |
| **🔌 API Gateway Config** | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **📧 Email Dispatcher** | ✓ | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ |
| **📱 SMS Nodes** | ✓ | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ |
| **💳 Invoices Ledger** | ✓ | ✓ | ✕ | ✕ | ✓ | ✕ | ✕ |
| **💰 Wallet Balance Adjust**| ✓ | ✕ | ✕ | ✕ | ✓ | ✕ | ✕ |

---

## SECTION 4: BACKEND REST API SPECIFICATION (`server.ts`)

### 4.1 Authentication Service
- **`POST /api/auth/register`**: Registers a new USER, hashes password using SHA256, initializes empty profiles.
- **`POST /api/auth/login`**: Authenticates credentials, returns active user role, updates `connectedDevices` session tracking.
- **`POST /api/auth/logout`**: Removes active session and updates session list.

### 4.2 Administration & Directory APIs
- **`GET /api/admin/data`**: Returns bundled data containing the users list, active deals, all tickets, system logs, active conversations, and settings. (Access restricted by role headers).
- **`POST /api/admin/users/create`**: Provisions a new user account with fields: email, password, username, mobile, role, and starting walletBalance.
- **`POST /api/admin/users/:email/action`**: Dispatches specific administrative actions. Payloads:
  - `{ action: "ban" }`: Sets `isBanned = true` and `status = "Banned"`.
  - `{ action: "suspend" }`: Sets `status = "Suspended"`.
  - `{ action: "activate" }`: Sets `isBanned = false` and `status = "Active"`.
  - `{ action: "edit", payload: { username, mobile, role } }`: Edits profile metadata.
  - `{ action: "change_password", payload: { password } }`: Resets account password.
  - `{ action: "change_wallet", payload: { walletBalance } }`: Overwrites user's purse balance.
  - `{ action: "kyc_approve" }`: Approves KYC status and sends system notification.
  - `{ action: "kyc_reject" }`: Rejects KYC documentation and alerts user.
  - `{ action: "send_notification", payload: { text, type } }`: Dispatches standard in-app notifications.
  - `{ action: "send_site_message", payload: { text, fileUrl } }`: Appends a message to the active support chat stream.
- **`POST /api/admin/users/:email/delete`**: Irreversibly deletes user from database (Super Admin only).
- **`POST /api/admin/broadcast`**: Dispatches a global broadcast notice to all registered system users simultaneously.

### 4.3 Ticketing & Appraisal APIs
- **`GET /api/tickets`**: Retrieves user-facing ticket lists.
- **`POST /api/tickets/create`**: Enqueues new Appraisal, support, or Escrow ticket.
- **`POST /api/tickets/:id/reply`**: Appends conversational exchange from user or manager.
- **`POST /api/tickets/:id/status`**: Updates active ticket workflow (Open/Closed).
- **`POST /api/tickets/:id/appraise`**: Locks the appraisal pricing, saves `assessedValueUsd`, commentary, and appraiser email.

---

## SECTION 5: DECOUPLED ADMİN PANEL WORKSPACE (`/admin`)

The `/admin` route renders the unified dashboard. Inside the sidebar, the administrator can navigate through **23 functional screens**. Below are the visual layouts, interaction workflows, and components for each:

### 5.1 🏠 Dashboard (Control Center)
- **Top Row Statistics**: Grid showing total registered users, active escrow deals volume, completed eFootball/COD appraisals, and lifetime platform revenue in USD.
- **Performance Telemetry**: Dual chart tracking CPU, Memory load, and request volume over time.
- **Interactive Action Rails**: Fast link widgets to create an admin account, reset passwords, or view urgent disputes.

### 5.2 👤 Users (Database Directory)
- **Directory Table**: Fully searchable directory table supporting filters for roles (`Super Admin`, `Admin`, etc.) and account states (`Active`, `Suspended`, `Banned`).
- **User Action Drawer**: Clicking a user opens a slider profile view. In-app features:
  - **Identities Summary**: Registration dates, linked device list, active sessions.
  - **Quick Action Row**: Large functional buttons for: **[BAN]**, **[UNBAN]**, **[SUSPEND]**, **[KYC APPROVE]**, **[KYC REJECT]**.
  - **Balance Adjuster**: Form input to instantly add or deduct wallet USD currency.
  - **Password Changer**: Form to override the user's login password.

### 5.3 👮 Admins (Administrative Roster)
- Displays all administrative personnel.
- Provisioning form to easily create and authorize new administrative nodes by assigning their starting specialization role.

### 5.4 🛡 Roles (Role Matrix Mapper)
- Interactive grid matrix displaying privileges mapped across roles (`Super Admin`, `Admin`, `Support`, `Moderator`, `Finance`, `Content Manager`).
- Permits Super Admin to visually toggle checkboxes, adding or revoking endpoint permission classes dynamically.

### 5.5 🔑 Permissions (Fine-grained Authorization)
- Panel highlighting specific restricted operations (e.g., direct SQL execution, user accounts hard deletion).
- Shows who holds these permissions, detailing active authorization stamps.

### 5.6 💬 Support Chats (Live Thread stream)
- **Conversations Split Layout**: 
  - Left pane lists threads sorted by active state with an online status glow indicator. Includes a real-time keyword filter.
  - Right pane presents the active chat box.
- **Live Features**:
  - **Seen & Typing Indicators**: Visual simulation of read/unread states and agent typing states.
  - **Inline Message Actions**: Hovering over sent messages reveals a trash can to delete or a pencil to edit.
  - **File & Image Attachments**: Dedicated file input which appends asset URLs directly inside the message payload.

### 5.7 🎫 Tickets (Support Tickets Queue)
- Lists support-specific tickets (e.g., "Middleman Escrow Issues", "Payment Delays").
- Unified support reply form allowing managers to respond or close the ticket.

### 5.8 📋 Appraisal Requests (Valuation Queue)
- Unified queue of appraisal tickets waiting for valuation reviews (Call of Duty, Clash of Clans, eFootball).
- **Manual Pricing Form**: Provides deep parameter calculations. The expert inputs final appraisal valuation, writes custom advice, and issues a secured stamp certificate.

### 5.9 🔔 Broadcast (Mass Notification Dispatcher)
- Direct form panel featuring a text input and alert level selections (`info`, `success`, `warn`, `error`).
- Submitting sends a global system notice to *every single user's notification array* instantly.

### 5.10 📁 Files (Visual Media Manager)
- Grid layout highlighting uploaded screenshots, passport KYC documents, and proof-of-payment receipts.
- Direct file inspector to audit uploaded files or clean storage paths.

### 5.11 🎮 Games (Multiplayer Metadata Configuration)
- Form to edit general multiplayer game properties, dynamic level multipliers, and legendary asset values used by the online auto-appraisal calculator.

### 5.12 📰 CMS (Content Management System)
- Unified interface to modify static elements in the user space (e.g., homepage announcement banners, eFootball news tickers, help articles, and FAQ accordions).

### 5.13 📊 Reports & Stats (Financial Ledgers)
- Detailed analytical ledger summing active trades, total USD volumes, escrow commission logs, and user wallet withdrawals.

### 5.14 📈 Analytics (Growth Trends)
- Interactive graph plotting user signups, appraisal submissions, and volume curves over 30-day windows.

### 5.15 📡 Telemetry (VM Virtual Machine Resources)
- Visual meters tracing Node.js container resource consumption, current memory heap, active client socket connections, and system uptime metrics.

### 5.16 📝 System Logs (SQLite DB Raw CLI Console)
- **Database terminal sandbox**: High-privilege CLI workspace.
- **SQL Execution Console**: Text editor permitting the Super Admin to write and execute SQL statements directly on the production-replica SQL database. Shows real tabular row results or detailed database parsing errors in real-time.

### 5.17 🗄 Backup (Database Backups Node)
- Form enabling instant download of the complete `database.json` file.
- Restore console to upload a backup JSON state, instantly replacing database state safely.

### 5.18 ⚙ Settings (System Constants & Formulas)
- Fields to configure the platform constants: commission percentage (%), base Dollar exchange rate to Tomans (e.g., `68500`), minimum transaction fees, and 2FA policy options.

### 5.19 🔌 API Gateway (Dynamic Integrations Console)
- Active dashboard mapping integrated public/private API keys, payment gateway links, and dynamic webhook configurations.

### 5.20 📧 Email Logs (Mail Dispatcher Ledger)
- Logs detailing sent notifications and emails dispatching account valuation stamps to users.

### 5.21 📱 SMS Systems (2FA Dispatch Logs)
- Log console detailing simulated SMS dispatcher events and authorization codes sent to users' phone numbers.

### 5.22 💳 Invoices / Payments (Invoicing Ledger)
- Database table highlighting invoice statuses (`Paid`, `Pending`, `Delivered`) and buyer/seller billing references.

### 5.23 💰 Wallets Ledger (Treasury Audit Ledger)
- Live treasury sheet detailing account deposit operations, user balance increments, and withdrawal logs.

---

## SECTION 6: THE ANTI-REGRESSION DEVELOPMENT PROTOCOL

To ensure the system only progresses, all engineering tasks must conform to this lifecycle:

1. **Prerequisite Analysis**: Read `MASTER_PROMPT.md` and verify state parameters inside `src/types.ts` and `src/components/AdminPanel.tsx` before writing edits.
2. **Path Integrity**: Path configurations must always remain exact and relative to the workspace. Do not mix URL symbols or introduce spacing typos.
3. **Surgical Verification**: Run `npm run lint` or `lint_applet` and `compile_applet` to check for syntax compliance after completing modular adjustments.
4. **Preservation Directive**: When modifying files with multiple tabs (such as `AdminPanel.tsx`), preserve all existing view cases, state values, and Persian translation mappings perfectly.

---
*End of Master Prompt Specification.*
