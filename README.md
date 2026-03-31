# CareerCopilot AI

> An AI-powered job search and career preparation platform built for students and fresh graduates.

CareerCopilot AI helps you upload your resume, get instant AI-powered job match scores, find skill gaps, optimize your resume bullets, generate interview prep questions, and track every application — all in one place.

---

## Live Demo

Deployed at: *(link to your live URL)*

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Database Schema](#database-schema)
5. [API Reference](#api-reference)
6. [Frontend Pages](#frontend-pages)
7. [AI Integration](#ai-integration)
8. [Environment Variables](#environment-variables)
9. [Running Locally](#running-locally)
10. [Deployment](#deployment)

---

## Features

| Feature | Description |
|---|---|
| Resume Upload & Parsing | Upload PDF/DOCX resume; AI extracts name, skills, education, experience |
| Job Listings | Browse 12+ pre-seeded real-world job listings with filtering |
| AI Job Match Score | Get a 0–100 match score per job based on your resume |
| Skills Gap Analysis | See which skills you have and which you're missing for each role |
| Resume Optimizer | AI rewrites your resume bullets to be more impactful for a specific role |
| Interview Prep | AI generates role-specific behavioural and technical interview questions |
| Application Tracker | Save, apply, and track every application (saved → applied → interviewing → offer/rejected) |
| Dashboard | Overview of all stats — matched jobs, saved roles, applications, interviews |

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | 5.9 | Type safety |
| Vite | 7 | Dev server + bundler |
| Tailwind CSS | 4 | Utility-first styling |
| shadcn/ui | latest | Pre-built accessible UI components (Button, Card, Badge, etc.) |
| Radix UI | latest | Headless primitives powering shadcn/ui |
| Wouter | 3 | Lightweight client-side router (replaces React Router) |
| TanStack Query | 5 | Server-state management, caching, loading/error states |
| Framer Motion | 11 | Page and element animations |
| Lucide React | latest | Icon library |
| Orval (generated) | — | Auto-generated React Query hooks from OpenAPI spec |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 24 | Runtime |
| Express | 5 | HTTP framework |
| TypeScript | 5.9 | Type safety |
| Drizzle ORM | latest | Type-safe PostgreSQL ORM |
| PostgreSQL | — | Relational database |
| Multer | latest | Multipart file upload handling |
| pdf-parse | latest | Extract text from uploaded PDF resumes |
| Zod | 4 | Runtime schema validation for API requests/responses |
| Pino | latest | Structured JSON logging |
| esbuild | latest | Bundles backend to a single `.mjs` for production |

### AI

| Technology | Purpose |
|---|---|
| OpenAI GPT (via Replit AI Integration proxy) | Resume parsing, job matching, resume optimization, interview question generation |
| `response_format: { type: "json_object" }` | Ensures structured JSON responses from the model |
| `max_completion_tokens` | Controls response length |

### Monorepo Tooling

| Tool | Purpose |
|---|---|
| pnpm workspaces | Monorepo package manager |
| Orval | Generates TypeScript API client + React Query hooks from `openapi.yaml` |
| `tsc --build` | Composite TypeScript project references across packages |

---

## Project Structure

```
career-copilot/
├── artifacts/
│   ├── api-server/               # Express backend API
│   │   ├── src/
│   │   │   ├── index.ts          # Server entry — reads PORT, starts Express
│   │   │   ├── app.ts            # Express setup — CORS, JSON parsing, route mounting
│   │   │   └── routes/
│   │   │       ├── index.ts      # Mounts all sub-routers under /api
│   │   │       ├── health.ts     # GET /api/health
│   │   │       ├── resume.ts     # POST /api/resume/upload, GET /api/resume/profile
│   │   │       ├── jobs.ts       # GET /api/jobs, GET /api/jobs/:id
│   │   │       ├── match.ts      # GET /api/match/:jobId
│   │   │       ├── optimize.ts   # POST /api/resume/optimize
│   │   │       ├── interview.ts  # GET /api/interview/:jobId
│   │   │       ├── tracker.ts    # GET/POST /api/applications, PATCH /api/applications/:id
│   │   │       └── dashboard.ts  # GET /api/dashboard
│   │   └── build.mjs             # esbuild bundler script
│   │
│   └── career-copilot/           # React + Vite frontend
│       ├── index.html            # HTML shell with Google Fonts
│       ├── vite.config.ts        # Vite config — proxy /api → API server
│       └── src/
│           ├── main.tsx          # React root mount
│           ├── App.tsx           # Wouter router + QueryClientProvider
│           ├── index.css         # Tailwind directives + CSS variables
│           ├── components/
│           │   ├── layout.tsx    # Sidebar nav + mobile nav wrapper
│           │   └── ui/           # shadcn/ui components
│           ├── pages/
│           │   ├── landing.tsx       # Hero landing page
│           │   ├── dashboard.tsx     # Stats overview
│           │   ├── jobs.tsx          # Job listings with filters
│           │   ├── job-detail.tsx    # Single job + AI Fit Analysis
│           │   ├── resume.tsx        # Resume upload page
│           │   ├── resume-optimize.tsx # AI resume optimizer
│           │   ├── interview-prep.tsx  # AI interview questions
│           │   ├── tracker.tsx       # Application tracker table
│           │   └── not-found.tsx     # 404 page
│           ├── hooks/
│           │   └── use-toast.ts      # Toast notification hook
│           └── lib/
│               └── utils.ts          # cn() className utility
│
├── lib/
│   ├── api-spec/
│   │   ├── openapi.yaml          # OpenAPI 3.1 spec (15+ endpoints)
│   │   └── orval.config.ts       # Codegen config → two output packages
│   ├── api-client-react/         # AUTO-GENERATED — React Query hooks
│   │   └── src/generated/        # useGetJobs, useGetJobMatch, etc.
│   ├── api-zod/                  # AUTO-GENERATED — Zod schemas
│   │   └── src/generated/
│   ├── db/
│   │   ├── src/
│   │   │   ├── index.ts          # Drizzle client (exports db, pool)
│   │   │   └── schema/
│   │   │       ├── index.ts      # Barrel re-export
│   │   │       ├── resume.ts     # resume_profiles table
│   │   │       ├── jobs.ts       # jobs table
│   │   │       ├── matches.ts    # job_matches table
│   │   │       └── applications.ts # applications table
│   │   └── drizzle.config.ts     # Drizzle Kit config
│   └── integrations-openai-ai-server/
│       └── src/
│           ├── index.ts          # Exports { openai, generateImageBuffer, ... }
│           └── client.ts         # new OpenAI({ apiKey, baseURL }) instance
│
└── scripts/
    └── src/
        └── seed.ts               # Seeds 12 job listings into the database
```

---

## Database Schema

### `resume_profiles`

Stores parsed resume data for the user.

```sql
CREATE TABLE resume_profiles (
  id          SERIAL PRIMARY KEY,
  name        TEXT,
  email       TEXT,
  phone       TEXT,
  summary     TEXT,
  skills      TEXT[],           -- e.g. ["Python", "React", "SQL"]
  education   JSONB,            -- [{ institution, degree, year }]
  experience  JSONB,            -- [{ company, role, duration, bullets }]
  raw_text    TEXT,             -- Full extracted PDF text
  created_at  TIMESTAMP DEFAULT now(),
  updated_at  TIMESTAMP DEFAULT now()
);
```

### `jobs`

Pre-seeded job listings (12 roles from Google, Meta, Stripe, OpenAI, Airbnb, etc.).

```sql
CREATE TABLE jobs (
  id               SERIAL PRIMARY KEY,
  title            TEXT NOT NULL,
  company          TEXT NOT NULL,
  location         TEXT,
  work_mode        TEXT,          -- 'remote' | 'hybrid' | 'onsite'
  job_type         TEXT,          -- 'full-time' | 'internship' | 'contract'
  description      TEXT,
  requirements     TEXT[],
  preferred_skills TEXT[],
  salary_min       INTEGER,
  salary_max       INTEGER,
  source           TEXT,
  apply_url        TEXT,
  company_logo     TEXT,
  posted_at        TIMESTAMP,
  created_at       TIMESTAMP DEFAULT now()
);
```

### `job_matches`

Caches AI match results per job (so we don't call OpenAI on every page view).

```sql
CREATE TABLE job_matches (
  id              SERIAL PRIMARY KEY,
  job_id          INTEGER REFERENCES jobs(id),
  score           INTEGER,         -- 0–100
  matched_skills  TEXT[],
  missing_skills  TEXT[],
  analysis        TEXT,
  created_at      TIMESTAMP DEFAULT now()
);
```

### `applications`

Tracks application status for each job.

```sql
CREATE TABLE applications (
  id         SERIAL PRIMARY KEY,
  job_id     INTEGER REFERENCES jobs(id),
  status     TEXT,              -- 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected'
  notes      TEXT,
  applied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);
```

---

## API Reference

All routes are prefixed with `/api`. The frontend proxies `/api/*` → backend via Vite's `server.proxy`.

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server health check |

### Resume

| Method | Path | Description |
|---|---|---|
| POST | `/api/resume/upload` | Upload a PDF/DOCX resume (multipart `file` field). Extracts text with `pdf-parse`, then calls OpenAI to parse name/email/skills/education/experience into JSON. Saves to `resume_profiles`. |
| GET | `/api/resume/profile` | Returns the latest parsed resume profile |

### Jobs

| Method | Path | Query Params | Description |
|---|---|---|---|
| GET | `/api/jobs` | `role`, `location`, `workMode`, `jobType`, `search`, `limit`, `offset` | List jobs with filtering and pagination |
| GET | `/api/jobs/:id` | — | Get a single job by ID |

### AI Match

| Method | Path | Description |
|---|---|---|
| GET | `/api/match/:jobId` | Compares the user's resume skills against the job's requirements. Returns `{ score, matchedSkills, missingSkills, analysis }`. Calls OpenAI if not cached in `job_matches`. Returns 404 if no resume uploaded yet. |

### Resume Optimizer

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/resume/optimize` | `{ jobId: number }` | AI rewrites the user's experience bullets to be stronger and more relevant to the target job role. Returns original bullets vs improved bullets. |

### Interview Prep

| Method | Path | Description |
|---|---|---|
| GET | `/api/interview/:jobId` | Generates role-specific interview questions: behavioural (STAR method), technical (based on job requirements), and tips. |

### Application Tracker

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/applications` | — | List all tracked applications |
| POST | `/api/applications` | `{ jobId, status }` | Add a job to the tracker |
| PATCH | `/api/applications/:id` | `{ status?, notes?, appliedAt? }` | Update application status or notes |

### Dashboard

| Method | Path | Description |
|---|---|---|
| GET | `/api/dashboard` | Returns aggregated stats: total matched jobs, saved roles, applications, recent activity, top matched skills |

---

## Frontend Pages

| Route | Component | What it does |
|---|---|---|
| `/` | `LandingPage` | Hero with CTA buttons |
| `/dashboard` | `DashboardPage` | Stats cards + recent activity |
| `/jobs` | `JobsPage` | Filterable job listings grid |
| `/jobs/:id` | `JobDetailPage` | Full job details + AI Fit Analysis sidebar |
| `/resume` | `ResumePage` | Drag-and-drop resume upload |
| `/resume/optimize/:jobId` | `OptimizePage` | AI resume bullet optimizer |
| `/interview/:jobId` | `InterviewPrepPage` | AI-generated interview questions |
| `/tracker` | `TrackerPage` | Application status tracker table |

---

## AI Integration

All AI calls use the OpenAI SDK (`openai` npm package) configured with Replit's AI proxy.

```typescript
// lib/integrations-openai-ai-server/src/client.ts
import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});
```

**Key AI prompts used:**

1. **Resume Parsing** (`POST /api/resume/upload`)
   - Extracts raw text from PDF via `pdf-parse`
   - Sends to GPT with a system prompt to return structured JSON: `{ name, email, phone, skills[], education[], experience[] }`

2. **Job Match Scoring** (`GET /api/match/:jobId`)
   - Compares resume skills array against job `requirements[]` and `preferredSkills[]`
   - Returns `{ score: 0-100, matchedSkills[], missingSkills[], analysis: string }`
   - Result is cached in `job_matches` to avoid repeated API calls

3. **Resume Optimizer** (`POST /api/resume/optimize`)
   - Takes raw experience bullets from resume + job description
   - Returns before/after pairs with improved STAR-method bullets

4. **Interview Prep** (`GET /api/interview/:jobId`)
   - Returns `{ behavioural[], technical[], tips[] }` tailored to the role's requirements

All prompts use:
```typescript
response_format: { type: "json_object" },
max_completion_tokens: 2000
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for session signing |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | Yes | Provided automatically by Replit AI integration |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | Yes | Provided automatically by Replit AI integration |
| `PORT` | Yes | Port for API server (assigned by Replit) |

---

## Running Locally

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL database

### Setup

```bash
# Clone the repo
git clone https://github.com/sravani150602/career-copilot-ai.git
cd career-copilot-ai

# Install all dependencies (hoisted across monorepo)
pnpm install

# Set environment variables
cp .env.example .env
# Fill in DATABASE_URL, SESSION_SECRET, and OpenAI credentials

# Push database schema
pnpm --filter @workspace/db run push

# Seed the database with 12 job listings
pnpm --filter @workspace/scripts run seed

# Start the API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Start the frontend (in another terminal)
pnpm --filter @workspace/career-copilot run dev
```

The frontend will be at `http://localhost:5173` and will proxy `/api/*` → `http://localhost:8080`.

---

## Deployment

This is a full-stack application requiring:
- A Node.js runtime (for the Express API server)
- A PostgreSQL database
- Environment variable support

**Supported platforms:**
- [Replit](https://replit.com) — fully supported, one-click deploy
- [Render](https://render.com) — deploy API as a Web Service, frontend as a Static Site
- [Railway](https://railway.app) — supports Node.js + PostgreSQL natively
- [Fly.io](https://fly.io) — Docker-based deployment

> **Note:** GitHub Pages is not suitable for this project because it only hosts static files. The Express backend and PostgreSQL database require a server runtime.

---

## How the Code Generation Works

The API client and Zod schemas are **auto-generated** from the OpenAPI spec:

```
lib/api-spec/openapi.yaml
        ↓ (pnpm --filter @workspace/api-spec run codegen)
lib/api-client-react/src/generated/   ← React Query hooks (useGetJobs, useCreateApplication, ...)
lib/api-zod/src/generated/            ← Zod validation schemas
```

If you change the API spec (`openapi.yaml`), re-run codegen:
```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## License

MIT — free to use, modify, and distribute.
