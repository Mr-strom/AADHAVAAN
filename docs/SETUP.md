# Aadhavaan Setup Guide

## Development setup

The repository is a React, TypeScript, Tailwind, Express, tRPC, Drizzle, and MySQL/TiDB application. The managed project environment already supplies the database and platform OAuth variables. Do not commit `.env` files or copy secret values into documentation.

1. Run `pnpm install`.
2. Run `pnpm drizzle-kit migrate` to apply reviewed migrations.
3. Run `pnpm dev`.
4. Run `pnpm check` and `pnpm test` before every checkpoint or handoff.

## First leader sequence

1. The project owner uses the owner-authenticated leader setup action.
2. The owner creates the first Aadhavaan leader with a permanent username and a strong initial password.
3. The leader creates invited member accounts and shares initial credentials privately.
4. Members sign in using the Aadhavaan username/password screen.
5. Members may update display information and password; usernames stay fixed.

## Production configuration checklist

| Requirement | Configuration needed |
| --- | --- |
| Password sessions | Confirm HTTPS production deployment and the managed `JWT_SECRET` environment variable |
| Workspace and Panda files | Use managed S3 storage; keep database records to metadata only |
| Panda capture | Build browser MediaRecorder capture and enforce 20 seconds client-side and server-side |
| Panda transcription | Use the provided server transcription helper with `language: "en"` |
| Physical chat cleanup | The cron-only, idempotent `POST /api/scheduled/cleanup-temporary-chat` handler is included. After deploying the latest checkpoint, create a project-level Heartbeat job (for example, hourly) for that endpoint; do not use in-process timers. |
| CMRIT campus status | Ask for browser location permission; the app stores only `College` within the CMRIT Bengaluru 650 m campus radius or `Unknown` outside it. Exact device coordinates are never stored or displayed. |
| Live calls | Select a WebRTC or meeting-provider solution, then implement authenticated workspace room access before enabling it |

## Deployment note

The application must be checkpointed before publishing. Once published, the project owner can use the built-in hosting and custom-domain configuration. No external hosting is required for the first release.
