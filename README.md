# Cloud Multi-Model Router

An explainable, cost-aware AI multi-model router with a FastAPI backend and a Next.js + Tailwind CSS SaaS dashboard.

## Monorepo Structure

```
cloud-multi-model-router/
├── backend/     # FastAPI, SQLAlchemy Async, Supabase Auth, Gemini & OpenRouter providers
├── frontend/    # Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Supabase JS
└── docs/        # Architecture & setup documentation
```

## Running the Backend

```powershell
cd backend
.\venv\Scripts\python.exe server.py
```

Run backend tests:

```powershell
cd backend
.\venv\Scripts\python.exe -m pytest
```

## Running the Frontend

```powershell
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
