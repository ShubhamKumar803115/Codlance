# Codlance: Separated React (Vite) Frontend & Next.js App Router Backend

A competitive programming platform with clean architecture separation between the frontend single-page application and the server-side backend API.

```
codlance/
  frontend/     React 18 + Vite SPA, Tailwind CSS, React Router, Monaco Editor
  backend/      Next.js 14 (App Router API Route Handlers), Mongoose, MongoDB Atlas, Judge0
```

## Running the Application

### Terminal 1: Next.js Backend
```bash
cd backend
npm install
cp .env.example .env     # Ensure MONGODB_URI and JWT_SECRET are set
npm run seed             # Seed 58 problems, test cases, admin, user, sample contests
npm run dev              # Runs Next.js backend on http://localhost:3000
```

### Terminal 2: React (Vite) Frontend
```bash
cd frontend
npm install
cp .env.example .env     # Sets VITE_API_URL=http://localhost:3000
npm run dev              # Runs Vite dev server on http://localhost:5173
```

Seeded test logins:
- Admin: `admin@codlance.dev` / `admin123`
- User: `user@codlance.dev` / `user123`

## Architecture & Technology Separation

### Frontend (`frontend/`)
- **Core**: React 18, JavaScript (JSX), Vite build tool
- **Routing**: React Router v6 (`react-router-dom`)
- **Styling**: Tailwind CSS with dark mode support
- **Editor**: Monaco Editor (`@monaco-editor/react`)
- **API Client**: Standalone service configured via `VITE_API_URL`
- **Zero Next.js / Zero SSR dependencies**: Pure, client-rendered SPA

### Backend (`backend/`)
- **Framework**: Next.js 14 with App Router
- **Runtime**: Node.js runtime with Next.js Route Handlers (`app/api/**/route.js`)
- **Database**: MongoDB Atlas with Mongoose schemas
- **Auth**: JWT-based authentication with bcrypt password hashing and RBAC (`user`, `admin`, `superadmin`)
- **Code Execution**: Remote Judge0 API sandbox integration for C, C++, Python, Java, JavaScript
- **CORS**: Edge middleware configured securely for Vite frontend origin (`http://localhost:5173`)
- **Zero Express dependencies**: Express server, Express routers, and Express middleware completely removed

## Features
- **Authentication**: JWT register, login, forgot password, profile edit, role-based protection
- **Interactive Practice**: 58 curated problems across difficulty tiers (Easy, Medium, Hard, Expert)
- **Monaco Code Editor**: Code runner supporting 5 languages (C, C++, Python, Java, JavaScript) with sample test cases
- **Sandboxed Judging**: Server-side test evaluation using Judge0 with hidden test cases
- **Contest Engine**: Real-time timer synchronized with server clock, individual countdowns, anti-cheat server enforcement
- **Live Leaderboard**: Global rankings and per-contest leaderboards with penalty time tie-breaking
- **User Dashboard**: Solved problems tracking, streak counting, activity charts, and achievements
- **Admin Panel**: Contest lifecycle management (Draft, Publish, Go Live, End, Cancel), problem management, user role assignment

## Builds
To build both applications separately:
```bash
# Backend build
cd backend && npm run build

# Frontend build
cd frontend && npm run build
```
