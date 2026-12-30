# OnboardFlow — Product Spec (v1)

OnboardFlow is a micro-SaaS client onboarding & approval portal for agencies and freelancers.

## Scope (v1 only)

### 1. Multi-Tenant Workspaces & Auth
- Agency signup/login via Auth.js (Credentials + optional Google/GitHub).
- Auto-create a default Workspace on signup with: `name`, `slug`, `brandColor`, `logoUrl`, `plan: FREE | PRO`, `lemonSqueezyCustomerId`.

### 2. Database Models (Prisma)
- **User**
- **Workspace** (name, slug, brandColor, logoUrl, plan: FREE | PRO, lemonSqueezyCustomerId)
- **WorkspaceMember** (role: OWNER | MEMBER)
- **Client** (id, workspaceId, name, email, company, createdAt)
- **Project** (id, workspaceId, clientId, title, magicToken, status: ONBOARDING | IN_REVIEW | COMPLETED, createdAt)
- **ChecklistItem** (id, projectId, title, description, type: FILE_UPLOAD | APPROVAL | INFO_INPUT, status: PENDING | SUBMITTED | APPROVED | CHANGES_REQUESTED, fileUrl, clientNote, order, updatedAt)

Relationships/constraints (implementation intent):
- Workspace has many members, clients, projects.
- Client belongs to a workspace and has many projects.
- Project belongs to a workspace and a client; has many checklist items.
- `magicToken` is cryptographically random and unique per project.

### 3. Agency Dashboard (`/dashboard`)
- Header/sidebar with workspace settings (custom brand color & logo URL gated to PRO plan).
- Create Client + Project with starter checklist templates: "Website Launch" and "Brand Identity".
- Review client submissions, view submitted links/files/notes, and mark items Approved or Request Changes.

### 4. Client Magic Link Portal (`/portal/[token]`)
- No password needed. Displays agency workspace name (plus custom brand color & logo if PRO).
- Visual progress bar of onboarding tasks.
- Interactive cards per item: submit a file URL/link, submit text info, or click "Approve" / "Request Changes" with a comment.

### 5. SaaS Billing & Limits (Lemon Squeezy ready)
- **Free tier:** max 1 active client, default OnboardFlow branding.
- **Pro tier ($29/mo):** unlimited clients + custom workspace branding.
- Pricing modal + `/api/webhooks/lemonsqueezy` endpoint verifying `X-Signature` HMAC.
- DEV_MODE one-click "Simulate Pro Upgrade / Downgrade" button in Billing settings so the SaaS flow can be demoed without live store approval.

## Non-goals (v1)
- No real file storage/upload hosting (use file URL/link submission).
- No email sending infrastructure required for v1 demo (magic link can be copied/displayed).
- No multi-workspace switching UI beyond basic support in data model (single default workspace on signup is sufficient).
