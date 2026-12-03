# TaskNest — Plan · Focus · Progress · Connect

A full-stack gamified productivity platform combining verified daily quest execution, strict streak tracking, a companion pet sanctuary, focus chambers, boss battles, real-time analytics, notifications, and team project workflows.

---

## Overview

TaskNest transforms everyday productivity into an interactive progression system built around verifiable action rather than passive checklists:

- **Verified Quest Engine:** Personal quests require starting an active work session and submitting completion proof; system quests for Focus Mode, Boss Battles, and Pet Care complete only when the corresponding in-app activity is genuinely finished.
- **Strict Daily Streak:** Enforces a maximum of `+1` streak per local calendar day (resetting cleanly if a day's `23:59` cutoff is missed).
- **Focus Chamber:** Fullscreen focus timer with atmospheric presets, audio feedback, and automatic quest/XP progression upon session completion.
- **Companion Pet Sanctuary:** Interactive companion care with vitality, happiness, hunger meters, and evolution milestones.
- **Boss Battles:** Defeat procrastination bosses such as the *Procrastination Hydra* using Vanguard Strikes charged by completed quests.
- **Team Projects & Collaboration:** Project workspaces with categories (`Hackathon`, `Startup`, `Project`, `Coursework`), team member rosters, task assignments, and deliverable proof review.
- **Analytics, Notifications, Profile & Settings:** Live per-user Weekly/Monthly/Yearly productivity charts, 56-day activity heatmap, real-time notification alerts, custom character avatars, audio toggle, and theme customization.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | TanStack Start, TanStack Router, React 19, TypeScript, Tailwind CSS v4, Radix UI, Recharts, Lucide Icons |
| **Backend** | Django 4.2, Django REST Framework, SimpleJWT, Django Channels / Daphne |
| **Database** | PostgreSQL (Production) · SQLite (Local Dev) |

---

## Repository Structure

```text
TaskNest/
├── frontend/               # TanStack Start + React + TypeScript application
│   ├── src/
│   │   ├── routes/         # Dashboard, Tasks, Focus, Pet, Bosses, Analytics, Projects, Profile, Settings
│   │   ├── components/     # AppShell, QuestSystem, and UI primitives
│   │   └── lib/            # Auth store, Quest & Streak engine, Projects store, Rewards audio engine
├── backend/                # Django REST API modular apps
│   ├── config/             # Settings, ASGI/WSGI, root URLs
│   └── apps/               # accounts, tasks, streaks, timer, pets, avatars, xp_system, analytics, social
├── docs/                   # Architecture, API contract, roadmap, and specification documents
├── LICENSE.md              # Proprietary license & copyright terms
└── README.md               # Project overview & licensing notice
```

---

## Local Setup

### 1. Backend (Django)
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

### 2. Frontend (Vite + TanStack Start)
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:8080` and connects to the Django API at `http://localhost:8000/api/v1`.

### 3. Production Deployment (PostgreSQL)
1. Set `DJANGO_SETTINGS_MODULE=config.settings.prod` and configure `DATABASE_URL` (PostgreSQL), `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS` (see [`backend/.env.example`](./backend/.env.example)).
2. Run `python manage.py collectstatic --noinput && python manage.py migrate`, then serve via `gunicorn config.wsgi:application` or `daphne config.asgi:application`.
3. Set `VITE_API_URL=https://your-backend-domain.com/api/v1` when building/deploying the frontend (see [`frontend/.env.example`](./frontend/.env.example)).

---

## License & Copyright

![Proprietary Notice — Copyright © 2026 Navneet Sharma — All Rights Reserved](./docs/assets/proprietary-shield.svg)

This project and all original source code, designs, visual assets, and documentation contained in this repository are **proprietary** and protected under applicable copyright laws.

- **Copyright © 2026 Navneet Sharma. All Rights Reserved.**
- **Public Viewing Only:** This repository is publicly visible on GitHub solely for portfolio inspection, technical evaluation, and educational reference. Public visibility does **not** make this project open-source and does **not** grant permission to copy, modify, redistribute, republish, or commercially use any original materials without explicit written authorization from the copyright owner.
- **Full Terms:** See [**`LICENSE.md`**](./LICENSE.md) for the complete proprietary license, restrictions, and contact details.
- **Third-Party Components:** Third-party frameworks, libraries, and dependencies used in this repository remain the property of their respective owners and are governed by their respective licenses.
