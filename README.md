# OnboardFlow

OnboardFlow is a micro-SaaS **client onboarding & approval portal** for agencies and freelancers. Agencies create onboarding checklists, share a secure magic link with clients (no client login), review submissions, and manage plan limits/branding.

## What’s included (MVP)

- **Multi-tenant workspaces & auth** (Auth.js / NextAuth v5 credentials)
  - Signup creates a User + default Workspace + WorkspaceMember (OWNER) atomically
  - Workspace-scoped dashboard data (tenant isolation)
- **Agency dashboard**
  - Create Client + Project with starter templates ("Website Launch", "Brand Identity", Blank)
  - Checklist progress, status tracking, project detail review screen
  - One-click copy magic link (`/portal/[token]`)
- **Client magic-link portal** (`/portal/[token]`)
  - No password; token-scoped access to a single project only
  - File/link submissions, info inputs, approvals / request-changes (with comment)
  - Auto-updates project status (ONBOARDING / IN_REVIEW / COMPLETED)
- **SaaS billing/limits (Lemon Squeezy-ready)**
  - Free: 1 active client, default branding
  - Pro ($29/mo): unlimited clients, custom workspace branding (logo + color)
  - Lemon Squeezy webhook endpoint (HMAC signature verification)
  - DEV_MODE "Simulate Pro Upgrade / Downgrade" toggle for demos

## Tech stack

- **Next.js 16 (App Router)** + TypeScript
- **Tailwind CSS v4** + **shadcn/ui** components
- **Prisma ORM v6** + PostgreSQL
- **Auth.js (NextAuth v5 beta)** with Credentials provider (JWT sessions)
- **Zod** validation
- **bcryptjs** password hashing
- **Sonner** toasts

## Architecture (high level)

```text
src/
  app/
    page.tsx                         # SaaS landing page
    login/ register/                 # Auth pages
    dashboard/                       # Agency workspace (protected)
      actions.ts                     # Client/project/checklist server actions
      settings/                      # Branding + billing settings
      projects/[projectId]/          # Project review/detail
    portal/[token]/                  # Public magic-link client portal (token-scoped)
      actions.ts                     # Client submission server actions
    api/
      auth/[...nextauth]/            # Auth.js handlers
      auth/register/                 # Registration endpoint
      webhooks/lemonsqueezy/         # Lemon Squeezy webhook (HMAC verified)
  components/                        # UI + dashboard/portal client components
  lib/
    prisma.ts                        # Prisma singleton
    workspace.ts                     # Auth + workspace scoping helper
    templates.ts                     # Starter checklist templates
  auth.ts                            # Auth.js config
prisma/
  schema.prisma                      # Data model
  seed.ts                            # Demo seed
```

### Security model

- **Agency routes** (`/dashboard/*`): require authenticated session; all queries/mutations are scoped to the current user’s workspace membership (`workspaceId`).
- **Portal routes** (`/portal/[token]`): no user auth; access is granted only by a valid project `magicToken`. Actions verify the token and that the checklist item belongs to that token’s project. Only that project’s data is loaded/rendered.
- **Branding/billing server enforcement**: custom branding saves and plan simulation are validated server-side (not just in the UI).

## Data model (Prisma)

- `User`, `Workspace`, `WorkspaceMember` (OWNER/MEMBER)
- `Client` (workspace-scoped)
- `Project` (workspace + client scoped, unique `magicToken`, status)
- `ChecklistItem` (project-scoped, type/status/order, submission fields)

## Local setup

### 1) Prerequisites
- Node.js **20.9+** (recommended for this Next.js version)
- PostgreSQL database (Neon/Supabase/local Postgres)

### 2) Install
```bash
npm install
```

### 3) Configure environment
Create/update `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?schema=public"
AUTH_SECRET="your-long-random-secret"

# Optional (billing demo / webhook)
DEV_MODE="true"
NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL="https://YOUR_STORE.lemonsqueezy.com/checkout/buy/..."
LEMONSQUEEZY_WEBHOOK_SECRET="your_lemonsqueezy_webhook_secret"
```

Notes:
- `AUTH_SECRET` is required by Auth.js.
- `DEV_MODE=true` enables the in-app “Simulate Pro Upgrade / Downgrade” button in production-like demos.
- `NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL` powers the “Upgrade via Lemon Squeezy” button (workspace id is appended as `checkout[custom][workspace_id]`).

### 4) Set up database
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 5) Run
```bash
npm run dev
```

Open http://localhost:3000

## Demo credentials (seed)

- **Email:** `agency@demo.com`
- **Password:** `password123`

The seed creates a "PixelCraft Studio" workspace, one sample client (Acme Co), one project, and starter checklist items (including a portal magic token).

## Lemon Squeezy webhook setup

Endpoint:
- `POST /api/webhooks/lemonsqueezy`

Configure in Lemon Squeezy:
1. Set the webhook signing secret and use the same value in `LEMONSQUEEZY_WEBHOOK_SECRET`.
2. Subscribe to subscription events (at least `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_expired`).
3. Ensure your checkout passes `custom_data.workspace_id` (the app appends it to the checkout URL automatically when `NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL` is set).

Behavior:
- Verifies `X-Signature` using HMAC SHA-256 + timing-safe comparison
- `subscription_created` / `subscription_updated` (active/on_trial/past_due) => sets workspace to `PRO` and stores `lemonSqueezyCustomerId`
- `subscription_cancelled` / `subscription_expired` => downgrades workspace to `FREE`

## Useful scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npx tsc --noEmit     # Type check
npx prisma db push   # Push schema to DB
npx prisma db seed   # Seed demo data
```

## Notes

- This MVP stores file submissions as links/URLs (no file storage provider).
- `cacheComponents` is disabled in `next.config.ts` to avoid Next.js 16.5 blocking-route dev warnings for dynamic auth/DB routes.
