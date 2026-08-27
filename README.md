# مصروفي — Masroufi

**تحكم في مالك، خطط لمستقبلك** — Control your money, plan your future.

A personal & family finance app for Arabic-first (with French/English) users in Mauritania, with support for multiple currencies (MRU, USD, EUR, GBP).

This repository contains a **real, working core** of the product described in the original spec — not a UI mockup. Every screen listed below is wired to a live NestJS API backed by PostgreSQL, with authentication, per-user data isolation, and persisted state. The spec itself describes a multi-month, multi-team product (36+ screens, OCR, voice AI, offline sync, family/business modes, an admin console...); what's here is the money-management foundation everything else would be built on, done properly, plus an honest, scoped-out roadmap for the rest (see [What's not built yet](#whats-not-built-yet)).

## What's implemented and working

### Backend — `backend/` (NestJS + TypeScript + PostgreSQL/Prisma)

- JWT authentication with refresh-token rotation (hashed & stored server-side, revocable), Argon2 password hashing, rate limiting (`@nestjs/throttler`), Helmet, strict CORS, global input validation (`class-validator`).
- Every resource is scoped by `user_id` at the query level — a user can never read or write another user's data. Ownership is re-checked on every mutation, not just at the list level.
- Modules: `auth`, `users`, `wallets` (incl. inter-wallet transfer, atomic balance updates), `categories` (system defaults + per-user custom), `transactions` (income/expense with wallet balance side-effects, filtering, search, sort, pagination), `budgets` (monthly, per category, with live spent/remaining calculation), `savings-goals` (with contribution history), `debts` (owed-to-me / i-owe, partial payments), `statistics` (summary, by-category breakdown, monthly evolution, period comparison).
- PostgreSQL schema via Prisma (`backend/prisma/schema.prisma`) with proper relations, foreign keys, indexes, and a unique constraint preventing duplicate budgets per category/month.
- Verified: `npx tsc --noEmit` and `npx nest build` both pass with zero errors. (No live PostgreSQL instance was available in this environment to run an end-to-end smoke test — see [Running it](#running-it) to do that yourself; the SQL layer is otherwise exercised entirely through Prisma's typed query builder, so there is no hand-written SQL to mistrust.)

### Mobile — `mobile/` (Expo + React Native + TypeScript)

- Full i18n system (`src/i18n`) with Arabic, French, and English — every string in the built screens is translated via `react-i18next`, no hardcoded text. Adding a fourth language is one new `translation.json` file.
- Automatic RTL/LTR: Arabic forces RTL layout via `I18nManager`, French/English force LTR. Switching language flips the whole app's layout direction (reloads via `expo-updates` to apply it everywhere, the standard RN approach — see `src/store/useSettingsStore.ts`).
- Language and currency are independent, each persisted separately, matching the spec.
- Real light/dark theme (`src/theme`) using the specified palette (`#16A34A` primary, `#0F172A`/`#1E293B` dark surfaces), synced to the user's saved preference.
- A small reusable design system (`src/components`): Button, Input, Card, Badge, ProgressBar, TransactionItem, BottomSheet, Avatar, Toast, EmptyState, Screen.
- Screens, all live against the API (no mock data): Splash, Language select, Login, Register, Dashboard, Add income/expense, Wallets + inter-wallet transfer, Budgets, Savings goals + contributions, Debts + payments, Statistics (category breakdown + 6-month evolution), Profile, Settings (language/currency/theme/private-mode/logout/delete account).
- Bottom navigation matches the spec's 5-tab layout with a central floating **+** button opening the quick-action sheet (income / expense / transfer / debt).
- Auth session (access + refresh token) stored in `expo-secure-store`; axios interceptor auto-refreshes on 401.
- Verified: `npx tsc --noEmit` passes with zero errors across the whole app.

## Architecture

```text
projet_Masroufi/
├── backend/                 NestJS API
│   ├── prisma/schema.prisma  Database schema (source of truth)
│   ├── prisma/seed.ts        Default categories seed
│   └── src/
│       ├── modules/          One folder per domain (auth, wallets, transactions, ...)
│       ├── common/           Guards, decorators, filters shared across modules
│       └── database/         Prisma service/module
└── mobile/                  Expo app
    └── src/
        ├── i18n/{ar,fr,en}    Translation files
        ├── theme/             Colors, typography, ThemeProvider
        ├── components/        Design system
        ├── screens/           One file per screen
        ├── navigation/        Auth stack, main tabs, root stack
        ├── services/          API clients (one per backend module) + axios instance
        ├── hooks/             React Query hooks per domain
        └── store/             Zustand: auth session, language/currency settings
```

## Running it

### This machine's current setup (already running)

This machine has a system-wide PostgreSQL 17 installed (`C:\Program Files\PostgreSQL\17`), but its `postgres` superuser password wasn't available. Rather than touch that shared instance's security config, a **second, isolated PostgreSQL instance dedicated to this project** was created — same binaries, separate data directory, separate port, zero admin rights needed:

- Data directory: `C:\Users\client\masroufi-pgdata`
- Port: **5433** (the system instance keeps using 5432, untouched)
- Role: `masroufi` / password: `32784261`, database: `masroufi`
- `backend/.env` is already configured with `DATABASE_URL="postgresql://masroufi:32784261@localhost:5433/masroufi?schema=public"`

To manage this instance:

```bash
# start
"C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "C:\Users\client\masroufi-pgdata" -l "C:\Users\client\masroufi-pgdata\server.log" -o "-p 5433" start

# stop
"C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "C:\Users\client\masroufi-pgdata" stop
```

Both the API and the Expo dev server are currently running in the background:
- Backend: http://localhost:3000/api/v1 (logs in `backend/server.log`)
- Expo/Metro: http://localhost:8090 (logs in `mobile/expo.log`) — scan the QR it prints with Expo Go, or open `exp://192.168.100.120:8090` manually on a phone on the same Wi-Fi. If your phone can't reach it, check Windows Firewall isn't blocking inbound connections to Node on your LAN.

The whole flow (register → login → create wallet → income/expense → balance → budget → transfer → savings contribution → debt payment) was smoke-tested directly against this live database and returns correct numbers.

### Fresh setup elsewhere (or after cloning this repo)

```bash
cd backend
cp .env.example .env      # point DATABASE_URL at any PostgreSQL 14+ instance
npm install
npx prisma migrate dev --name init   # creates tables
npm run prisma:seed                  # loads default categories
npm run start:dev                    # http://localhost:3000/api/v1
```

```bash
cd mobile
npm install
npx expo start
```

Edit `apiUrl` in `mobile/app.json` (`expo.extra.apiUrl`) to point at your backend — use your machine's LAN IP (not `localhost`) when testing on a physical device.

There's also a convenience root `package.json`: `npm run backend`, `npm run mobile`, or `npm run dev` (both at once, via `concurrently`) from `projet_Masroufi/`.

## What's *not* built yet

These were in the original spec but need infrastructure decisions, third-party services, or scope the user should weigh in on — they are **not** stubbed with fake buttons in the app, per the spec's own rule that every button must be real:

| Area | What it needs |
|---|---|
| OTP / biometric login | An SMS/WhatsApp OTP provider (Twilio, etc.) and device biometric wiring (`expo-local-authentication`) |
| Receipt OCR | An OCR provider (Google Vision, AWS Textract, or on-device ML Kit) plus a review/confirm UI |
| Voice-entry assistant | Speech-to-text (device or cloud) + intent parsing for "دفعت 500 أوقية للنقل"-style input |
| مساعد مصروفي (chat assistant) | An LLM integration constrained to the user's own data, plus a disclaimer UI ("not financial advice") |
| Offline mode + sync | A local DB (WatermelonDB/SQLite) mirroring the API schema, a sync/conflict-resolution protocol |
| Family mode | Household/role model (owner/admin/member), shared budgets with per-member permission checks |
| Shared expenses & groups | Group model, settlement/splitting algorithm, balances between members |
| Business mode | Products, stock, sales, purchases, clients/suppliers — effectively a second domain model |
| Subscriptions, events, shopping lists, net worth, archives | Each is a small CRUD module following the exact same pattern as `budgets` or `debts` above — straightforward to add once prioritized |
| Currency converter | A live exchange-rate provider (rates change daily; needs a source and a cache/refresh job) |
| Financing calculator | Pure frontend math (amortization formula) — no backend dependency, quick to add |
| Push notifications | Expo push tokens + a notification-trigger service (budget threshold, due dates, etc.) |
| Export (PDF/Excel/CSV) | A report-generation library server-side and file delivery/download flow |
| Admin dashboard | A separate web app (e.g. React admin) reading aggregate, non-financial metrics only |
| Private-mode auto-lock | App-state listener + PIN/biometric re-entry on foreground |

Each of these follows the same module pattern already established (NestJS module + Prisma model + typed API client + React Query hook + screen), so extending this codebase is mechanical, not a rewrite.
