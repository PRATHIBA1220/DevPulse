# DevPulse — Developer Productivity & Skill Tracker

Track. Improve. Build. Every day.

## The problem

Developer learning progress is scattered across a Notion doc, a spreadsheet of
LeetCode counts, and sticky notes — none of it connected, so consistency is invisible
until it's already broken and skill growth is never actually visible, just assumed.
DevPulse centralizes daily study logging, skill-level tracking, and progress analytics
into one dashboard backed by a real database, so the picture is always accurate and
always current.

## Status: Phase 4 of 10 (see roadmap below)

**Shipped so far:**
- Project scaffold: Flask app factory, blueprint architecture, SQLAlchemy models for
  User, Skill, Goal/GoalTask, Project, DailyLog
- Full **Auth module**: register, login, refresh, logout (JWT blacklisting via Redis),
  get/update profile, change password, delete account (cascades all user data),
  bcrypt password hashing, role claims, Swagger docs at `/api/docs/`
- Full **Skills**, **Daily Logs**, **Goals** (+ nested tasks), and **Projects** modules —
  all real CRUD, no mocks
- Real **Analytics**, two endpoints:
  - `/api/analytics/overview` — the dashboard summary (weekly hours, streak, skills
    breakdown, recent activity merged across all four modules)
  - `/api/analytics/detailed` — the dedicated Analytics page: 30-day trend, monthly
    totals, goal/project status breakdowns, per-skill progress, longest streak,
    all-time totals
  - Both cached per-user in Redis (60s), invalidated on every write to any module
- Public **marketing landing page** (`/`): animated hero (floating preview card,
  drifting gradient blobs, count-up stats, staggered bar-chart entrance), problem
  statement, feature grid, "how it works," tech stack, footer
- Authenticated app (`/app`): Dashboard, Skills, Goals, Daily Logs, Projects, and now
  **Analytics** (charts: 30-day area chart, monthly bar chart, goal/project status
  donuts, skill progress bars) and **Settings** (edit profile, change password, delete
  account with a danger zone) — every page pulls from the live API
- Topbar has a **back button** (hidden on the dashboard root) and a **profile menu**
  (name/email, Settings link, confirm-to-logout)
- 10/10 backend tests passing
- Docker Compose: Postgres, Redis, Flask API, Celery worker, Vite dev server

**Not yet built:** Celery background jobs, rate limiting rules, RBAC, full test
coverage, production deployment config.

## Quick start

```bash
docker compose up --build
```

- API: http://localhost:5000/api  (health check: `/api/health`)
- Swagger docs: http://localhost:5000/api/docs/
- Frontend: http://localhost:5173

First run creates the Postgres schema automatically via Flask-Migrate.

## Run tests

```bash
cd backend
pip install -r requirements.txt
pytest
```

## Tech stack

Flask · SQLAlchemy · PostgreSQL · JWT (Flask-JWT-Extended) · Redis · Celery ·
Flasgger (Swagger) · React · Vite · Tailwind CSS · Recharts

## Roadmap

| Phase | Scope |
|---|---|
| 1 | Flask basics, project setup, auth ✅ |
| 2 | Skills module (CRUD, progress tracking) |
| 3 | Goals module (goals + tasks) |
| 4 | Daily Logs module |
| 5 | Projects module (GitHub linking, status) |
| 6 | Analytics module (real aggregation, Redis caching) |
| 7 | Celery background jobs (streaks, reminders, digest emails) |
| 8 | Rate limiting, RBAC (admin routes), hardening |
| 9 | Pytest coverage across all modules |
| 10 | Production Docker/Gunicorn/Nginx deployment, CI |

## Project structure

```
devpulse/
├── backend/
│   ├── app/
│   │   ├── models/         # User, Skill, Goal, Project, DailyLog
│   │   ├── api/
│   │   │   ├── auth/       # ✅ built
│   │   │   ├── skills/     # next phase
│   │   │   ├── goals/
│   │   │   ├── daily_logs/
│   │   │   ├── projects/
│   │   │   └── analytics/
│   │   ├── utils/
│   │   ├── config.py
│   │   └── extensions.py
│   ├── tests/
│   ├── wsgi.py
│   ├── celery_worker.py
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── pages/           # Login, Register, Dashboard, + placeholders
│       ├── components/      # Sidebar, Topbar, StatCard
│       ├── layouts/
│       ├── context/         # AuthContext (JWT + auto-refresh)
│       └── api/client.js
└── docker-compose.yml
```
