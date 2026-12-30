<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# OnboardFlow — Agent Guide

## Stack
- Next.js 15+ (App Router), TypeScript, Tailwind CSS, shadcn/ui
- Prisma ORM v6 (`prisma@^6` and `@prisma/client@^6`) with PostgreSQL
- Auth.js (NextAuth v5)
- Zod validation

## Prisma singleton
- Always import Prisma from a single `src/lib/prisma.ts` global singleton instance to avoid connection exhaustion during Next.js hot reloads.
- Never instantiate `new PrismaClient()` directly in route handlers, server actions, or components.

## Multi-tenant security
- Every workspace, client, project, and checklist query on agency routes **MUST** verify the logged-in user belongs to that `workspaceId`.
- Never trust a `workspaceId` (or other tenant identifier) coming from the client without confirming membership/ownership against the authenticated session.

## Client portal security
- Public portal routes `/portal/[token]` **MUST** validate a cryptographically random `magicToken` on the `Project` record and strictly scope data to that single project.
- Portal actions must never expose or mutate data outside the token-matched project.

## Verification rule
- After each slice, run `npx prisma generate` (when schema changes) and `npx tsc --noEmit` to confirm zero TypeScript errors before finishing.

## Next.js 16.5 dev note
- `cacheComponents` is intentionally disabled in `next.config.ts` for this MVP. This avoids Next.js 16.5 blocking-route / instant-navigation dev warnings on dynamic routes that perform auth/Prisma reads (e.g. `/dashboard`, `/portal/[token]`).
