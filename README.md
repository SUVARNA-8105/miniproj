# CampusPulse AI

**One campus. One platform. Smarter solutions.**

CampusPulse AI is a Next.js campus operations app with a distinctive Forest/Ivory editorial design system. Students report and track issues, campus operations reviews, approves or rejects and assigns them, and maintenance staff works them to closure. Every workflow is backed by PostgreSQL.

---

## What works now

- **Student reporting** — validated title, description, category, building, area, floor, room and landmark, plus up to four photos (JPG/PNG/WebP, 5 MB each).
- **Real issue records** — monthly `CP-YYMM-NNN` complaint IDs allocated inside the create transaction; images stored under `uploads/` and served only through an authenticated route.
- **Automated triage abstraction** — `src/lib/ai/analyze-issue.ts` returns a clearly labelled rule-based fallback (`mode: "rules"`) when no AI provider is configured. It never claims to be AI. Suggestions are stored separately from the admin's final decision.
- **Status lifecycle** — `REPORTED → UNDER_REVIEW → APPROVED → ASSIGNED → IN_PROGRESS → ON_HOLD | RESOLVED`, plus `REJECTED`. Transitions are validated server-side and written to a timeline with actor, timestamp, from/to status and notes.
- **Student tracking** — own issues only, with queue filters (Pending, Approved, Assigned, In progress, Resolved, Rejected), search and priority/category/building filters, photo gallery, status stepper, department/assignee, public timeline and rejection/resolution details.
- **Admin operations** — real dashboard metrics and queue sections: Pending approval (reported + under review), Approved, Assigned, In progress (in progress + on hold), Resolved and Rejected. Each entry shows title, description, reporter name and `@username`, category, location, thumbnail, submission date and status. Search, filters, category/priority/department editing, internal notes, approve/reject with a required rejection reason, and department + staff assignment are all written to the database with actor and timestamp in the issue timeline and audit log.
- **Staff portal** — only assigned tasks; accept/start, work notes, hold with reason, resume, resolve with a mandatory fix note and optional completion photos.
- **Notifications** — in-app inbox with unread badge, mark-one and mark-all-read, and notifications for submission, approval, rejection, assignment, progress, hold and resolution. Admins are notified of new reports and of maintenance progress/resolution; students are notified of every decision on their report. Signed-in pages auto-refresh every 20 seconds (and when the tab regains focus) so new issues, decisions and unread counts appear without a manual reload.
- **Authentication** — username **or** email plus password (scrypt hashes with per-user salt). Public `/register` creates student accounts only, with unique username and email checks. Existing accounts keep working; administrators are provisioned with `npm run admin:create`.
- **Role-scoped detail page** — one reusable `/issues/[id]` view with role-specific actions. Students cannot see other students' reports or internal notes; staff cannot see unrelated assignments.
- **Live campus map** — schematic building map fed by real issues, with role-scoped markers, search, filters and links to the underlying reports.
- **Night theme**, responsive layout from 375px, visible focus states, 44px touch targets and `prefers-reduced-motion` support carried over from Phase 1.

The Lost & Found surfaces remain Phase 1 previews. They are not part of the Phase 2 workflow.

---

## Quick start

Requirements: Node.js 20+, npm 10+, and PostgreSQL. On a machine without a local PostgreSQL install, the repo includes embedded PostgreSQL for development.

## Deploy on Vercel

1. Create a Postgres database (Neon/Vercel Postgres/Supabase) and copy its connection string.
2. In Vercel, import the repo and set **Root Directory** to `campuspulse-ai` (this folder is the app root).
3. Add environment variables:
   - `DATABASE_URL` = your hosted Postgres connection string
   - `SESSION_SECRET` = a long random string
   - `AI_PROVIDER` = `none`
4. Deploy. The `vercel-build` script runs `prisma migrate deploy` then builds.
5. (Optional) Seed demo data once from your machine against the hosted DB: set `DATABASE_URL` to the hosted DB and run `npm run db:setup`.

**Note:** report photos are stored on local disk (`uploads/`). On Vercel this storage is ephemeral, so uploaded images may not persist across deploys/instances. Use Railway/Render/Fly with persistent disk if you need durable uploads before blob storage is added.

```bash
git clone https://github.com/syedfaizan-123/campuspules-AI.git
cd campuspules-AI/campuspulse-ai
npm install
cp .env.example .env

# Terminal 1 — start the embedded database on port 55432
npm run db

# Terminal 2 — migrate, seed and run the app
npm run db:setup
npm run dev
```

Open <http://localhost:3000>. `npm run db:reset` recreates the schema and reseeds demo data. Production uses a standard `DATABASE_URL` and does not need `npm run db`.

### Demo accounts

| Role | Username | Email | Password |
| --- | --- | --- | --- |
| Student | `student` | `student@campuspulse.demo` | `Campus@2026` |
| Administrator | `admin` | `admin@campuspulse.demo` | `Campus@2026` |
| Maintenance (Electrical) | `staff` | `staff@campuspulse.demo` | `Campus@2026` |
| Maintenance (Plumbing) | `plumbing` | `plumbing@campuspulse.demo` | `Campus@2026` |
| Maintenance (Housekeeping) | `housekeeping` | `housekeeping@campuspulse.demo` | `Campus@2026` |

Sign in with either the username or the email plus the password. One-click demo role buttons are also available on `/login` and in the sidebar; they sign in real database users. Set `DEMO_LOGIN="disabled"` to hide and reject one-click demo sign-in (recommended for a real deployment that has real accounts).

### Accounts and registration

- **Students** can self-register at `/register` (name, username, email, password). The server always assigns the `STUDENT` role; registration forms cannot request a role.
- **Administrators** are never created through public registration. Provision one from a trusted machine against the target database:

  ```powershell
  $env:ADMIN_NAME="Your Name"; $env:ADMIN_EMAIL="you@campus.edu"; $env:ADMIN_USERNAME="your.username"; $env:ADMIN_PASSWORD="a-strong-password"
  npm run admin:create
  ```

  The script refuses to overwrite an existing email or username and stores a scrypt hash only.
- **Maintenance** accounts are created by seeding demo data or by an administrator managing the database directly.
- Existing accounts are preserved by migration: each existing user receives a username derived from the email local part.

### Environment

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:55432/campuspulse?schema=public"
SESSION_SECRET="replace-with-a-long-random-string"
AI_PROVIDER="none"
# DEMO_LOGIN="disabled"
```

- `SESSION_SECRET` must be a long random value in deployment; a dev-only fallback exists for local use.
- `AI_PROVIDER="none"` selects the explicit rule-based fallback. No external AI calls are made.
- `DEMO_LOGIN="disabled"` turns off the one-click demo sign-in buttons (they stay on when the variable is unset).
- Never commit `.env`, `.pgdata/` or `uploads/`; all are gitignored.

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Any | Redirects to `/dashboard` |
| `/login` | Public | Username or email + password sign-in, plus demo buttons unless `DEMO_LOGIN="disabled"` |
| `/register` | Public | Student self-registration (always creates `STUDENT`) |
| `/dashboard` | Signed in | Redirects by role |
| `/student` | `STUDENT` | Own reports, search and filters |
| `/report` | `STUDENT` | Live report form with photo upload |
| `/issues/[id]` | Authorized | Shared detail page with role-specific actions |
| `/admin` | `ADMIN` | Issue operations center and real metrics |
| `/staff` | `MAINTENANCE` | Assigned work queue |
| `/notifications` | Signed in | In-app notification inbox |
| `/map` | Signed in | Live issue map, scoped by role |
| `/profile` | Signed in | Database-backed account summary |
| `/lost-found` | Signed in | Phase 1 preview |
| `/api/issues/[id]/images/[imageId]` | Authorized | Authenticated image serving |

Role dashboards are guarded server-side. Server actions re-check authentication and authorization on every mutation.

---

## Database

`prisma/schema.prisma` is the source of truth. Phase 2 added departments, location fields, assignment details, resolution/rejection fields, status history with `fromStatus`/`isInternal`, new notification types and query indexes while preserving existing data and Phase 1 models.

Key models: `User`, `Department`, `Issue`, `IssueImage`, `IssueUpdate`, `MaintenanceAssignment`, `Notification`, `Location`, `LostItem`, `Claim`.

Migrations live in `prisma/migrations/`:

- `20261128141647_phase2_issue_management` — Phase 2 workflow models (already in the database).
- `20261216120000_phase3_username_auth` — adds the unique `User.username` column and backfills every existing account from its email local part without touching ids, roles or passwords.

The seed is idempotent for departments, locations and users (including usernames), and skips issues when any already exist. Apply new migrations with `npx prisma migrate deploy` (or `npm run db:setup` locally); never use `migrate reset` on a database with real data.

---

## AI: implemented vs deferred

**Implemented:** a service abstraction with a deterministic fallback that records suggested category, priority, summary, improved title, suggested department and safety note, each explicitly marked `mode: "rules"` with the reason no provider is configured. Reporting does not depend on AI being available.

**Deferred:** real text/vision model integration. `AI_PROVIDER` and the service boundary are ready; adding a provider does not require rewriting the report form or workflow actions.

---

## Security

- Passwords are hashed with scrypt and a per-user random salt; unknown-identifier logins still run a dummy hash check.
- Signed, HttpOnly session cookie; role and active state are read from the database on every request.
- Client-supplied roles are never trusted; registration hardcodes `STUDENT`, and all server actions call the same role guards.
- Student, staff and admin queries are scoped by reporter/assignee/role before data leaves the server.
- Internal notes are filtered out for non-admins server-side.
- Uploads are validated by magic bytes, size and count; paths are constrained to the uploads directory and served through an authenticated route.
- Status transitions and assignment rules are validated inside transactions; invalid transitions are rejected.

---

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
npx prisma validate
npx prisma generate
```

Browser checks covered username and email sign-in, invalid credentials, student registration and duplicate checks, report creation with photo, student Pending/Approved/Assigned/In progress/Resolved/Rejected queue views, admin Pending approval → approve → assign, maintenance start → resolve, rejection with reason, cross-role URL denial, session persistence after refresh, notifications, auto-refresh, and 375px geometry.

---

## Known limits

- Lost & Found and its matching preview are still Phase 1 demo surfaces.
- The local database uses embedded PostgreSQL in the foreground; production should use a managed PostgreSQL instance.
- Notification delivery is in-app only; there is no email or push channel. Live updates are 20-second polling plus refresh-on-focus, not WebSockets.
- The dev session secret fallback, the seeded demo password, and the one-click demo role buttons are demo conveniences — set `SESSION_SECRET`, use real accounts, and set `DEMO_LOGIN="disabled"` for a real deployment.
- Report photos are stored on local disk (`uploads/`); serverless hosts with ephemeral filesystems need blob storage for durable images.
- Heatmaps, recurrence trends and live AI classification remain deferred until a real provider and more accumulated data exist.

---

## Status

Phase 2 issue management and the Phase 3 backend/authentication/queue repair are complete and verified locally. The hosted deployment must be redeployed (or run `prisma migrate deploy` against its database) to pick up the new migration.
