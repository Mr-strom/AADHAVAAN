# Aadhavaan

<div align="center">

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![tRPC](https://img.shields.io/badge/tRPC-v11-2596BE?logo=trpc&logoColor=white)](https://trpc.io/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.44-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![MySQL / TiDB](https://img.shields.io/badge/Database-MySQL%20%2F%20TiDB-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest%20Passed-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**An invite-only collaboration platform for private communities, hackathon teams, and project workspaces.**

*Field Notes Design System • Privacy-First Architecture • Ephemeral Community Chat • Retained Project Context*

</div>

---

## Overview

**Aadhavaan** is an invite-only collaboration platform built for hackathons, engineering teams, and private working communities. It replaces chaotic public channels and bloated chat servers with a deliberate, calm, and structured workspace.

The core design philosophy separates transient conversation from persistent project intelligence:
- **Community Conversations are Temporary**: General, group, and direct messages automatically expire after 24 hours.
- **Project Work Retains Context**: Workspaces preserve discussion threads, tasks, decision pins, shared files, code references, and GitHub repository context.

---

## Architectural Highlights

```text
Browser Client (React 19 + Vite)
  ├─ Field Notes Visual System (Light / Dark responsive shell)
  ├─ Type-safe tRPC Client & React Query
  ├─ Privacy-first on-device Campus Boundary Check (CMRIT Bengaluru)
  └─ MediaRecorder Audio Capture for Panda Voice Notes

Express + tRPC Server (Node.js + TypeScript)
  ├─ Signed HTTP-Only Cookie Member Sessions
  ├─ Role & Workspace Membership Authorization
  ├─ Scrypt Password Hashing with Constant-time Verification
  ├─ Panda 20-Second English Audio Validation & Transcription
  └─ Scheduled Heartbeat Ephemeral Cleanup API (`/api/scheduled/cleanup-temporary-chat`)

Data & Storage Layer
  ├─ MySQL / TiDB (Relational schema via Drizzle ORM)
  └─ S3 Object Storage (Protected workspace files & private Panda audio clips)
```

---

## Key Features

### 1. Field Notes Design System
Crafted to feel like a premium engineering notebook rather than a glowing gamer server:
- **Ink (`#202522`)**: Navigation rails, primary text, and dense work surfaces.
- **Warm Paper (`#F4EBDD`)**: Warm tactile page canvases and cards.
- **Forest Green (`#1E6B57`)**: Primary actions, active workspaces, and positive states.
- **Sage (`#DDE7DF`)**: Quiet fills, tags, and secondary panels.
- **Amber (`#F2B84B`)**: Mentions, active calls, temporary notices, and focus highlights.

### 2. Privacy-First Identity & Access Management
- **Invite-Only Onboarding**: Leaders provision member accounts with permanent usernames and strong initial passwords.
- **Discreet Leadership**: Leaders do not carry public badges or global labels across the community.
- **Strict Isolation**: Leaders cannot inspect private direct messages, member personal device storage, private Panda folders, or unjoined workspace calls.

### 3. Workspaces & Project Intelligence
- **Dedicated Workspaces**: Independent membership boundaries, channels, and threads.
- **Decision Pins**: Time-bound pins (10 minutes, 24 hours, or 2 days) to lock decisions during hackathons.
- **Task Management**: Structured task tracking with assignment and status flows.
- **Protected File Storage**: S3-backed workspace file attachments (up to 10 MB per file).
- **GitHub Integration Context**: Surface code references and repository links directly in workspace channels.

### 4. Campus Location Privacy (CMRIT Bengaluru)
- Explicit user consent is requested for browser geolocation.
- The client evaluates device coordinates against a 650 m on-device campus radius.
- Only `College` or `Unknown` is transmitted to the server.
- **Exact latitude, longitude, and movement histories are never stored, logged, or exposed.**

### 5. In-Call Collaboration Tools
- **Croc**: 20-second personal video/audio clip.
- **Panda Notes**: 20-second English voice notes recorded during calls, automatically transcribed and saved exclusively to the recording member's private Panda folder.
- **Slot**: Ephemeral in-call text chat for participants currently in the live call.

### 6. Automated Retention & Purging
- Temporary community messages feature an `expiresAt` timestamp (24-hour TTL).
- Expired messages are excluded dynamically from all database read queries.
- A scheduled Heartbeat cron endpoint (`POST /api/scheduled/cleanup-temporary-chat`) executes physical deletion safely without in-process node timers.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI Primitives, Lucide Icons, Framer Motion, Wouter |
| **State & API** | tRPC v11, TanStack React Query v5, SuperJSON, Zod |
| **Backend** | Node.js, Express, TypeScript, tsx, Jose (JWT), Scrypt |
| **Database & ORM** | MySQL / TiDB, Drizzle ORM, Drizzle Kit |
| **Storage & Media** | AWS SDK (S3 Client & Presigner), Built-in Voice Transcription Wrapper |
| **Testing & Quality** | Vitest, TypeScript (`tsc --noEmit`), Prettier |

---

## Repository Structure

```text
aadhavaan/
├── client/                     # Frontend SPA application
│   ├── index.html              # HTML entry point with Field Notes font links
│   ├── public/                 # Static public assets
│   └── src/
│       ├── _core/              # Core client hooks & wrappers
│       ├── components/         # Radix UI and Field Notes design components
│       ├── contexts/           # React contexts (Theme, Session, etc.)
│       ├── hooks/              # Custom React hooks
│       ├── lib/                # Client utilities & tRPC vanilla client
│       ├── pages/              # App screens (Home, ComponentShowcase, NotFound)
│       ├── App.tsx             # Application route root
│       ├── index.css           # Design tokens, CSS variables, & utilities
│       └── main.tsx            # React application bootstrapper
├── docs/                       # Comprehensive architectural & design documentation
│   ├── ANTIGRAVITY_BUILD_PACK.md
│   ├── ANTIGRAVITY_PROMPTS.md
│   ├── ARCHITECTURE.md
│   ├── BUILD_STATUS.md
│   ├── ISSUE_REPORT_TEMPLATE.md
│   ├── PROJECT_BRIEF.md
│   ├── SAFETY_AND_PRIVACY.md
│   ├── SETUP.md
│   └── UI_SPEC.md
├── drizzle/                    # Drizzle ORM schema & SQL migrations
│   ├── migrations/             # Generated schema metadata
│   ├── 0000_*.sql              # Base database schema
│   ├── 0001_*.sql              # Collaboration & workspace tables
│   ├── 0002_*.sql              # Member sessions & retention fields
│   ├── relations.ts            # Drizzle relational mappings
│   └── schema.ts               # Type-safe Drizzle schema definition
├── patches/                    # Package patches (e.g., wouter fix)
├── server/                     # Backend Express + tRPC service
│   ├── _core/                  # Server entry, vite dev middleware, transcription
│   ├── routers/                # tRPC procedure routers (account, collaboration)
│   ├── scheduled/              # Scheduled jobs (temporary chat cleanup)
│   ├── aadhavaanAuth.ts        # Member session & scrypt password auth
│   ├── db.ts                   # Drizzle database client & helpers
│   ├── storage.ts              # S3 storage helpers & presigned URLs
│   ├── routers.ts              # Main tRPC appRouter composition
│   └── *.test.ts               # Backend unit & integration test suites
├── shared/                     # Isomorphic types, constants, and campus logic
│   ├── campus.ts               # On-device CMRIT geofence calculations
│   ├── const.ts                # Application constants & limits
│   └── types.ts                # Shared TypeScript contracts
├── drizzle.config.ts           # Drizzle Kit configuration
├── package.json                # Project manifest and scripts
├── pnpm-lock.yaml              # Deterministic pnpm dependency lockfile
├── tsconfig.json               # TypeScript compiler configuration
├── vite.config.ts              # Vite bundler configuration
└── vitest.config.ts            # Vitest test runner configuration
```

---

## Getting Started

### Prerequisites
- **Node.js**: `v20.x` or `v22.x`
- **Package Manager**: `pnpm` (`v10.x` recommended)
- **Database**: MySQL 8.0+ or TiDB instance

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Mr-strom/AADHAVAAN.git
   cd AADHAVAAN
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the root directory (or ensure the managed environment provides these):
   ```env
   NODE_ENV=development
   PORT=3000
   DATABASE_URL=mysql://user:password@localhost:3306/aadhavaan
   JWT_SECRET=your-super-secure-jwt-secret-key
   ```

4. **Apply database migrations**:
   ```bash
   pnpm db:push
   ```

5. **Start the development server**:
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Starts the Express + Vite development server with hot module reloading (`tsx watch`) |
| `pnpm build` | Compiles frontend assets with Vite and bundles server with esbuild into `dist/` |
| `pnpm start` | Runs the production build from `dist/index.js` |
| `pnpm check` | Runs full TypeScript type verification (`tsc --noEmit`) |
| `pnpm test` | Runs the complete unit and integration test suite with Vitest |
| `pnpm format` | Formats all source files with Prettier |
| `pnpm db:push` | Generates and executes Drizzle ORM database migrations |

---

## Non-Negotiable Safety & Privacy Guidelines

- **No Leader Surveillance**: Leaders cannot view direct messages, member personal files, or private Panda folders.
- **Zero Coordinate Storage**: Precise GPS locations are never transmitted or saved. Only `College` or `Unknown` status is retained.
- **Protected Transcripts**: Panda notes are private to the author and strictly English-only with a 20-second hard cap.
- **Constant-Time Verification**: Passwords use salted `scrypt` hashing with timing-safe comparison.
- **Strict Data Retention**: Ephemeral chat data is purged after 24 hours via protected cron endpoints.

---

## Developer Documentation

Detailed specifications and architectural guides are available in the [`docs/`](docs/) directory:

- 📘 [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) — Complete product brief and user model.
- 🏗️ [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System boundaries, data models, and storage rules.
- 🎨 [`docs/UI_SPEC.md`](docs/UI_SPEC.md) — Field Notes visual tokens, typography, and screen inventory.
- 🔒 [`docs/SAFETY_AND_PRIVACY.md`](docs/SAFETY_AND_PRIVACY.md) — Privacy policies and security invariants.
- ⚙️ [`docs/SETUP.md`](docs/SETUP.md) — Development and production deployment sequence.
- 📋 [`docs/BUILD_STATUS.md`](docs/BUILD_STATUS.md) — Current implementation milestones and roadmap.

---

## License

This project is licensed under the [MIT License](LICENSE).
