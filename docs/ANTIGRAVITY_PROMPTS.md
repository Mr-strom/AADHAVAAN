# Antigravity Continuation Prompts

Use one prompt at a time. Each prompt assumes the coding agent is working inside this repository. Do not ask it to rewrite unrelated files or bypass the safety rules.

## Shared guardrail header

Paste this header above every implementation prompt.

```text
You are continuing the Aadhavaan repository, an invite-only community and project-workspace collaboration platform. Preserve the Field Notes design system: charcoal navigation, warm paper surfaces, forest-green primary actions, sage utilities, amber attention, responsive light/dark themes, accessible focus states, and restrained motion below 300 ms.

Do not add public signup, public invite links, fake reviews, fake ratings, fake testimonials, raw-password storage, browser-only security checks, exact user location display, leader badges, or access to private chats/Panda folders/calls. Permanent usernames cannot be changed. Shared files must be at most 10 MB and stored in S3 with metadata in the database. Panda accepts exactly 20-second English workspace-call notes stored only under the owner’s private Panda folder. Community/group/private messages expire after 24 hours; project workspace history and shared project materials remain retained. Add/adjust Vitest tests, run `pnpm check` and `pnpm test`, and report every changed file.
```

## 1. Bind the access UI to real member sessions

```text
[Paste the shared guardrail header]

Review `client/src/pages/Home.tsx`, `server/routers/account.ts`, and `server/aadhavaanAuth.ts`. Replace any remaining prototype-only access state with `trpc.account.current`, `trpc.account.login`, `trpc.account.logout`, and `trpc.account.requestPasswordReset`. Show loading, success, and safe generic failure states. Preserve the owner-authenticated first-leader bootstrap path. Add a member-session test and do not reveal whether a reset username exists.
```

## 2. Connect community, group, and private chat

```text
[Paste the shared guardrail header]

Connect the Community UI in `client/src/pages/Home.tsx` to `trpc.collaboration.community` and `trpc.collaboration.conversations`. Render actual rooms and active messages. Send messages optimistically and roll back on failure. Build group and private-room creation dialogs that only expose members the current user may message. Confirm that community, group, and private messages receive a 24-hour expiresAt value and are not returned after expiry. Add unit tests for room membership enforcement and message expiry.
```

## 3. Connect workspaces, tasks, pins, and retained search

```text
[Paste the shared guardrail header]

Connect the workspace overview and Project Orion views to `trpc.collaboration.workspaces`, `messages`, `tasks`, `pins`, and `search`. Implement create workspace, invite member, send workspace message, create task, and create one decision pin with exactly 10 minutes, 24 hours, or 2 days duration. Retained search must query workspace history and never surface expired temporary chat or another workspace’s data. Use dialogs with validation and tests for workspace membership and pin durations.
```

## 4. Add retained workspace-file uploads

```text
[Paste the shared guardrail header]

Implement a server-side workspace-file upload procedure using S3. Enforce workspace membership, filename normalization, accepted MIME types, and a 10 MB maximum before upload. Store only key/url/metadata in `aadhavaan_workspace_files`; never store bytes in MySQL. Add a retained workspace-file list and download UI. Add tests for unauthorised access and the 10 MB rejection path.
```

## 5. Finish the Panda folder flow

```text
[Paste the shared guardrail header]

Implement browser MediaRecorder capture inside the workspace-call UI. Enforce a hard 20-second timer, accepted audio MIME type, and a 10 MB maximum. Upload only through `trpc.collaboration.panda.uploadAndTranscribe`, show a safe in-progress state, and list the member’s own notes through `panda.listMine`. Do not expose Panda notes to leaders or other workspace members. If transcription is not English, show a clear rejection and do not persist metadata. Add tests for duration, language, owner-only query scope, and invalid S3 key prefix.
```

## 6. Add automatic broad Home/College status safely

```text
[Paste the shared guardrail header]

Implement a location-settings flow. Request browser location permission only after an explicit button press. Design a configuration model for a member Home geofence and leader-managed College/campus geofences. Evaluate coordinates on-device where possible; send/store only Home, College, or Unknown—not raw coordinates or history. Use Unknown when no configured boundary matches. Update `trpc.account.updateOwnLocation` with only the broad label. Add tests for no exact-coordinate persistence and Unknown fallback.
```

## 7. Gate Team Access and finish leadership controls

```text
[Paste the shared guardrail header]

Connect the Team Access screen only for `role === leader`. Use `trpc.account.list`, `create`, `resetPassword`, and `setStatus`, plus workspace invitation procedures. Ensure normal members cannot load the Team Access route or call leader procedures. Keep the supervision-policy notice neutral and never show a global leader badge. Add authorization tests for every leader mutation.
```

## 8. Configure physical retention cleanup after deployment

```text
[Paste the shared guardrail header]

Read the repository’s periodic-update guidance first. Implement a protected, idempotent POST `/api/scheduled/cleanupTemporaryMessages` that authenticates a cron identity and deletes only expired community/group/private messages and expired decision pins. Never delete workspace discussion, shared project materials, or Panda notes. Do not use setInterval or node-cron. Save a checkpoint, request deployment, and only then create a project-level Heartbeat schedule. Add handler tests with expired and retained fixtures.
```

## 9. Add real workspace calls only after choosing a provider

```text
[Paste the shared guardrail header]

Do not create an unrestricted public video room. First present a provider decision: authenticated WebRTC provider or external meeting link. Once selected, create a per-workspace room authorization flow. Only workspace members may obtain a room token or join link. Keep Croc, Panda, and Slot restricted to workspace calls. Do not enable whole-call recording by default. Add authorization, leave-call, and denied-access tests.
```

## 10. Final quality pass

```text
[Paste the shared guardrail header]

Audit all routes, tRPC procedures, storage keys, error messages, and responsive screens. Verify desktop and Android breakpoints. Confirm all protected resources have server-side authorization. Confirm all temporary records are filtered by expiry. Run `pnpm check` and `pnpm test`, then prepare an honest release note listing completed work, deferred integrations, required production configuration, and rollback steps.
```
