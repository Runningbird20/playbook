# ▶ Playbook

Web app for sports coaches: build a roster with positions, design plays on a
football field with a drag-and-drop editor, organize them into playbooks, and
share each playbook with players through private links — no player accounts
needed.

## Features

- **Coach accounts** — email + password signup/login (JWT session cookie).
- **Teams & rosters** — add players with name, jersey number, and position
  (QB, WR, RB, … with suggestions).
- **Visual play designer** — drag roster players onto a field, draw routes
  with arrows (solid/dashed, multiple colors), autosaves as you work.
- **Playbooks** — group plays, reorder, add notes.
- **Player share links** — each player gets a private unguessable URL
  (`/p/<token>`) showing exactly the playbooks shared with them, read-only.
  Links can be regenerated from the roster page if one leaks.

## Stack

Next.js (App Router) + TypeScript · Prisma 7 + SQLite (better-sqlite3
adapter) · react-konva canvas editor · Tailwind CSS v4 · zod validation.

## Getting started

```bash
npm install
cp .env.example .env        # then set a real JWT_SECRET
npx prisma migrate dev      # creates dev.db and tables
npm run dev                 # http://localhost:3000
```

Optional demo data (coach `demo@playbook.local` / `demopassword`):

```bash
npx tsx prisma/seed.ts
```

## Notes

- SQLite keeps local setup zero-config; switch the Prisma datasource to
  Postgres for multi-instance deployments.
- There is no self-service password reset (no email sending in v1).
- Public `/p/*` routes are rate-limited, `no-store`, and excluded via
  robots.txt; playbooks that aren't shared with a token return 404.
