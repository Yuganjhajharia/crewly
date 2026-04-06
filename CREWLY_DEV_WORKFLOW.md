# Crewly — Local Dev + Production Workflow

> **Golden rule:** `main` = production. Never work directly on `main`. Everything goes through `dev` first.
> **AI rule:** Never push, merge, or deploy automatically. Always ask for confirmation first.

---

## Environment Setup

### Branch Structure

```
main          ← Live on Vercel + Render. Auto-deploys on push. Never commit here directly.
dev           ← Your active development branch. Push here daily.
feature/xyz   ← Individual features. Branch off dev, merge back into dev.
hotfix/xyz    ← Emergency fixes only. Branch off main, merge back into main + dev.
```

### Environment Files

```
/frontend
  .env.local          ← Local dev only (never commit)
  .env.production     ← Points to live Render backend URL

/backend
  .env                ← Local DB + secrets (never commit)
  .env.production     ← Neon prod DB + live SMTP credentials
```

**Add to `.gitignore` immediately:**
```
.env
.env.local
.env.production
.env*.local
```

Set all production secrets directly in the **Vercel dashboard** and **Render dashboard** — never in code.

---

## Key Environment Variables

### Frontend `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Frontend `.env.production`
```env
NEXT_PUBLIC_API_URL=https://your-app.onrender.com
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Backend `.env`
```env
DATABASE_URL=postgresql://localhost:5432/crewly_dev
JWT_SECRET=your-local-secret
SMTP_HOST=localhost
SMTP_PORT=1025
NODE_ENV=development
```

### Backend (set in Render dashboard)
```
DATABASE_URL=your-neon-production-url
JWT_SECRET=your-strong-production-secret
SMTP_HOST=your-live-smtp-host
NODE_ENV=production
```

---

## Neon Database Branching (Recommended)

Neon supports Git-like database branches. Use this to mirror your code branches:

| Code branch | Neon DB branch | Purpose |
|-------------|---------------|---------|
| `main` | `main` | Production data — never touch locally |
| `dev` | `dev` | Staging data — safe to experiment |
| local | local PostgreSQL | Fully local, no cloud dependency |

Create a Neon branch: Go to Neon dashboard → Branches → New Branch → name it `dev`.

---

## Daily Development Workflow

```
1.  git checkout dev
2.  git pull origin dev              ← Always start with latest
3.  Code your feature locally
4.  Test on localhost:3000
5.  git add . && git commit -m "feat: your feature"
6.  [ASK] → AI shows what will be pushed, waits for confirmation
7.  git push origin dev              ← Only after confirmation
8.  Test on Vercel preview URL
9.  When stable → [ASK] → open PR: dev → main
10. [ASK] → Merge confirmed → Vercel + Render auto-deploy to production
```

---

## ⚠️ AI Confirmation Rule — Push & Deploy

**The AI must never push, merge, or deploy without explicit confirmation.**

Before executing any of the following, the AI must stop and ask:

> "Here's what I'm about to run:
> `[command]` on branch `[branch]` → destination `[remote/environment]`
> Files affected: [list]
> Confirm? (yes / no)"

### Commands that require confirmation

| Command | Why it needs confirmation |
|---------|--------------------------|
| `git push` (any branch) | Writes to remote, triggers Vercel preview |
| `git merge` (any branch) | Changes branch history |
| `git push origin main` | Triggers live production deploy |
| `npx drizzle-kit push:pg` | Mutates the database schema |
| `vercel --prod` | Direct production deploy |
| PR merge (dev → main) | Deploys to production |
| PR merge (hotfix → main) | Deploys to production |

### Commands that do NOT need confirmation (read-only)

```
git status
git log
git diff
git fetch
npm run build (local)
./start-dev.ps1
```

### What the confirmation prompt must show

Before pushing or merging, the AI must display:

1. The exact command it wants to run
2. The source branch and destination branch / remote
3. A summary of files changed (from `git diff --stat`)
4. Any new environment variables that need to be added to dashboards
5. Whether a DB migration is involved

Only after the user types **"yes"** or **"confirm"** should the AI proceed.
If the user says **"no"** or anything else, the AI must stop and ask what to do instead.

---

## Vercel Configuration

In your Vercel project settings:

- **Production branch:** `main`
- **Preview branches:** `dev`, `feature/*` (auto-detected)
- **Environment variables:** Set `NEXT_PUBLIC_API_URL` separately for Production vs Preview

Every push to `dev` gets its own preview URL like:
`https://crewly-dev-xyz.vercel.app`

---

## Render Configuration

- **Connect Render to:** `main` branch only
- **Auto-deploy:** On every push to `main`
- **Never point Render to `dev`** unless you create a separate staging service

### Optional: Staging Service on Render
If you want a full staging environment:
1. Create a second Render service: `crewly-backend-staging`
2. Connect it to the `dev` branch
3. Give it its own Neon `dev` branch DB URL
4. Point Vercel preview deployments to this staging backend URL

---

## Database Migration Rules

| Situation | What to do |
|-----------|-----------|
| Schema change locally | Run `npx drizzle-kit push:pg` against local DB only — ask first |
| Ready to deploy schema change | Test migration on Neon `dev` branch first — ask first |
| Merging to `main` | Run migration against Neon `main` BEFORE deploy — ask first |
| Rollback needed | Drizzle has no auto-rollback — write a reverse migration manually |

**Never run `drizzle-kit push:pg` against the production DB from your local machine.**
**Always ask for confirmation before running any drizzle migration.**

---

## Git Commit Convention

Use this format so your history stays readable:

```
feat: add contractor availability filter to /browse
fix: prevent double-booking race condition in booking router
chore: update drizzle schema for negotiations table
refactor: extract booking state machine to shared util
hotfix: patch JWT expiry check on protected procedures
```

---

## Hotfix Process (Production Bug)

When something breaks in production and needs an immediate fix:

```
1. git checkout main
2. git pull origin main
3. git checkout -b hotfix/describe-the-bug
4. Fix the bug
5. [ASK] → AI confirms files changed, then pushes hotfix branch
6. Open PR: hotfix/... → main
7. [ASK] → Confirm merge → auto-deploys to production
8. [ASK] → Confirm: git checkout dev && git merge main (keep dev in sync)
```

---

## Pre-Deploy Checklist

Before merging `dev` → `main`, the AI must run through this checklist and show results:

- [ ] No hardcoded `localhost` URLs anywhere in the codebase
- [ ] No `console.log` with sensitive data left in code
- [ ] All new `.env` variables documented and confirmed added to Vercel + Render
- [ ] Database migration tested on Neon `dev` branch
- [ ] Booking flows tested end-to-end on Vercel preview URL
- [ ] `npm run build` passes without errors locally
- [ ] JWT secret is different between local and production
- [ ] No direct commits to `main` in recent git log
- [ ] tRPC mutations protected by `protectedProcedure`

**The AI must show this checklist and get confirmation before proceeding with any merge.**

---

## Folder Reference

```
crewly/
├── frontend/
│   ├── .env.local          ← gitignored, local only
│   └── .env.production     ← gitignored, production URLs
├── backend/
│   └── .env                ← gitignored, local secrets
├── .gitignore              ← must include all .env files
├── CREWLY_DEV_WORKFLOW.md  ← this file
└── start-dev.ps1           ← local dev launcher (never runs in prod)
```
