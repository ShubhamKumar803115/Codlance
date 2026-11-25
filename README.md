# Codlance: Next.js + Express + MongoDB coding contest platform

```
codlance/
  frontend/   Next.js 14 (App Router, JavaScript, Tailwind CSS, Monaco editor)
  backend/    Express + Mongoose + JWT API, Judge0 judging, seed data (58 problems with tests)
  render.yaml Render blueprint for the backend
```

## Run locally (Node 18+ and a MongoDB, e.g. Atlas free tier or local `mongod`)

Terminal 1, backend:
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env, then edit MONGODB_URI and JWT_SECRET
npm run seed                # 58 problems + tests, admin, demo user, 4 sample contests
npm run dev                 # http://localhost:4000/health
```
Terminal 2, frontend:
```bash
cd frontend
npm install
cp .env.local.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                          # http://localhost:3000
```
Seeded logins: admin `admin@codlance.dev` / `admin123` (or ADMIN_EMAIL/ADMIN_PASSWORD from .env), user `user@codlance.dev` / `user123`.

## Features and where they live
| Feature | Frontend | Backend |
|---|---|---|
| Register / login / forgot + reset password, roles user/admin/superadmin | `app/login`, `app/register`, `app/forgot` | `routes/auth.js`, `middleware/auth.js` |
| Dashboard (stats, weekly activity, achievements, top coders) | `app/dashboard` | `routes/users.js` (`/me/stats`) |
| Problems (4 difficulty levels, search, topics) | `app/problems`, `app/problems/[slug]` | `routes/problems.js` |
| Contests: list, register/cancel, private invite codes, start, server-synced timer | `app/contests`, `app/contests/[id]`, `components/Timer.js` | `routes/contests.js` |
| Code editor + Run / Submit in C, C++, Python, Java, JavaScript | `components/Workspace.js` | `routes/submissions.js`, `services/judge.js` (Judge0) |
| Submission history | `app/submissions` | `routes/submissions.js` |
| Leaderboards (global + per contest, penalty tie-breaks) | `app/leaderboard`, `components/Board.js` | `routes/leaderboard.js` |
| Profile (edit name/password, topics, achievements) | `app/profile` | `routes/users.js` |
| Admin: create/publish/cancel/delete contests, **Go live now / End now**, registrations, problems with test cases, users and roles, submissions | `app/admin` | `routes/contests.js`, `routes/problems.js`, `routes/admin.js` |

Rules enforced on the server: contest phase and deadlines use server time; one participation record per user and contest (unique index); submissions rejected after the deadline or for unregistered users; points awarded only on the first Accepted per contest problem; hidden tests never leave the server (`tests` is `select:false`); 64 KB code limit; 3-second rate limit per user.

## API summary (all under /api)
`POST auth/register|login|forgot|reset`, `GET auth/me` | `GET problems`, `GET problems/:slug`, admin `POST/PUT/DELETE problems` | `GET contests`, `GET contests/:id`, `POST|DELETE contests/:id/register`, `POST contests/:id/start`, admin `POST contests`, `PUT|DELETE contests/:id`, `POST contests/:id/publish|cancel|go-live|end`, `GET contests/:id/registrations` | `POST submissions/run`, `POST submissions`, `GET submissions/mine`, admin `GET submissions` | `GET leaderboard`, `GET leaderboard/contest/:id` | `GET users/me/stats`, `PUT users/me` | admin `GET admin/overview|users`, `PUT admin/users/:id/role`

## Deploy
Backend on Render: push the repo, create a Blueprint from `render.yaml`, set MONGODB_URI and FRONTEND_URL (your Vercel URL), run `npm run seed` once in the Render shell.
Frontend on Vercel: Root Directory `frontend`, env var NEXT_PUBLIC_API_URL = your Render URL.

## Honest notes
- Judging needs Judge0. The public `https://ce.judge0.com` is fine for testing but rate limited; use your own Judge0 or a RapidAPI key (`JUDGE0_KEY`) for real contests.
- Leaderboards refresh by polling every 15 seconds; Socket.IO is not included.
- Password-reset codes are logged and, when `SHOW_RESET_CODE=true`, returned in the API response (development). Connect an email provider in `routes/auth.js` for production.
- CSV export of contest results and contest analytics charts are not included.
