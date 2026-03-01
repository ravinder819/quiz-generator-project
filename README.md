# AutoQuiz – AI‑Powered Quiz Generator (Next.js + Supabase)

An AI‑assisted app that turns your study notes into quizzes. Upload notes (PDF/Text), generate MCQ/True‑False/Fill‑in‑the‑blank questions, practice in Study or Exam mode, and track performance.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Supabase (Auth, Postgres, RLS)
- shadcn/ui + Tailwind CSS
- Charts via Recharts

## Quick Start

1) Install deps

```bash
npm install
```

2) Environment

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
NEXT_PUBLIC_DEV_SUP/logindabase_REDIRECT_URL=http://localhost:3000/auth/callback
```

3) Supabase Auth URLs

- Authentication → URL Configuration
  - Site URL: `http://localhost:3000`
  - Redirect URLs: `http://localhost:3000/auth/callback`

4) Database schema

Run the SQL files in Supabase SQL Editor (in order):

- `scripts/001_create_profiles.sql`
- `scripts/002_profile_trigger.sql`
- `scripts/003_create_quizzes.sql`
- `scripts/004_create_quiz_attempts.sql`
- `scripts/005_create_quiz_progress.sql`

5) Dev server

```bash
npm run dev
```
Open http://localhost:3000

## Features

- Upload PDF/Text notes → AI quiz generation (fallback generator for short/scanned PDFs)
- Study mode with instant feedback and explanations
- Exam mode with timer and auto‑submit
- Auto‑save progress and resume later
- Results with per‑topic and per‑difficulty breakdown
- Dashboard, Leaderboard

## Useful Routes

- `/` – Landing
- `/auth/sign-up`, `/auth/login` – Auth
- `/dashboard` – Your quizzes and analytics
- `/upload` – Create a quiz from notes
- `/quiz/[id]` – Take a quiz
- `/leaderboard` – Top profiles by XP
- `/api/health` – Supabase connectivity check

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Build
- `npm start` – Start production server

> Note: A `lint` script exists, but ESLint is not installed in this project.

## CI

A minimal GitHub Actions workflow builds and type‑checks the project. You can extend it to run tests and lint.

## Troubleshooting

- Sign up disabled or auth errors → Make sure both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, and restart the dev server.
- “Text too short” when generating from PDFs → Use paste mode or a text‑based PDF; the app also falls back to a heuristic generator.
- 404 on `/leaderboard` → Included in this project under `app/(protected)/leaderboard/page.tsx`.

## License

MIT

