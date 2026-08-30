# Aadhavaan — Antigravity Build Pack

This pack is written for continuing the project in Antigravity or another coding agent. Attach the source archive with this file. Run the prompts **in order**. Do not ask the coding agent to rewrite the project from scratch; preserve the established architecture, privacy constraints, and Field Notes UI.

## Master continuation prompt

```text
You are continuing Aadhavaan, an invite-only private community and project-workspace web application. Read docs/PROJECT_BRIEF.md, docs/UI_SPEC.md, docs/SAFETY_AND_PRIVACY.md, docs/SETUP.md, docs/BUILD_STATUS.md, and this file before changing code. Preserve React + TypeScript + tRPC + Drizzle + MySQL/TiDB + S3 storage. Do not create mock customer reviews, fake testimonials, or fake production data.

Use Field Notes UI: charcoal ink navigation, warm paper canvas, forest green primary actions, sage support, amber attention. Build responsive desktop and Android browser UI. Every mutation must be protected by a server-side membership or leader-permission check. Return only necessary personal data. Keep exact location, local-device storage, private chats, workspace calls, and Panda folders outside leader oversight.

After every module: run pnpm check and pnpm test; add focused Vitest tests for authorization and rules; update todo.md accurately. Never implement scheduled work with setInterval/node-cron. Use the existing authenticated POST /api/scheduled/cleanup-temporary-chat endpoint and the configured platform Heartbeat job for temporary-message cleanup.
```

## Module prompts

### 1. Audit and stabilize the current project

```text
Start by reading todo.md and docs/BUILD_STATUS.md. Identify every interface control that still uses development sample data, every unused tRPC query, and every server procedure not reachable from the UI. Do not remove the established Field Notes design. Replace only one vertical slice at a time with live data. Add loading, empty, error, and forbidden states. Run pnpm check and pnpm test. Update todo.md with only truthful statuses.
```

### 2. Membership and invite model

```text
Implement complete invite-only community and workspace membership. Leaders provision accounts. Workspace owners or authorized workspace managers can invite only existing community members. Add tables and protected tRPC procedures for invitations and membership changes. Enforce membership on every workspace read/write. Leaders must not be globally labelled, and private chats/calls/Panda folders cannot be obtained through leader oversight. Add tests covering member denial, manager success, and leader direct-call denial where appropriate.
```

### 3. Community, groups, and private chat

```text
Finish Community with persisted General, announcement, group, and private conversation UX. A conversation has explicit participant membership. Only participants may list/send temporary messages. Each temporary message gets expiresAt exactly 24 hours after creation. The UI shows loading/empty/error states and a concise expiry note. Wire reactions/stickers only if their server data model and permission checks exist. Do not retain private chat content in search results after expiry. Test membership denial, exact retention math, and expired-message filtering.
```

### 4. Workspace collaboration

```text
Finish persisted workspace interaction: create workspaces, invite members, list/create retained work messages, threads, tasks, temporary decision pins, Markdown/project files, GitHub links, and retained-content search. Every workspace procedure must call a common membership/manager authorization helper. Decide whether an invited leader behaves as a normal visible workspace participant (yes) and whether an uninvolved leader has only authorized read-only oversight (yes). Do not expose private chats, calls, or Panda notes in workspace history/search.
```

### 5. Files and retained search

```text
Improve the existing S3 workspace-file upload flow. Keep the 10 MB per-file limit server-side as well as client-side. Permit only an explicit MIME allowlist. Store metadata and S3 keys, not bytes, in MySQL. Add delete behavior with workspace-manager authorization and audit-safe metadata. List/download only after workspace membership validation. Extend retained search to messages/files/tasks/pins but never to expired temporary chats or Panda notes. Add test cases for oversized files, non-members, and private-content exclusion.
```

### 6. Profile, CMRIT status, and local storage

```text
Keep the permanent username read-only. Persist display name, email, GitHub URL, and LinkedIn URL only for the authenticated member. Public member payloads must not include email. For location, use the existing CMRIT Bengaluru campus boundary. Ask browser permission, classify only College or Unknown on-device, and store only that label. Never persist coordinates. Keep local storage as guidance only; do not upload the member’s device folders. Test email payload separation and campus boundary logic.
```

### 7. Calls, Croc, Panda, and Slot

```text
Keep calls workspace-only. Select an actual WebRTC or video provider before claiming live calls. The provider room token must be generated only after server-side workspace membership validation. Croc is a 20-second personal clip. Panda is exactly a 20-second English note; record with MediaRecorder, upload through the existing protected procedure, run transcription, and store it under members/{memberId}/panda/. Only the recording member may list or fetch it. Slot is in-call chat visible only to active authorized call members. On denied microphone permission, show an error and save nothing. Add tests for duration, ownership prefix, English rejection, and workspace access.
```

### 8. Leader Team Access

```text
Finish Team Access with the existing leader-only server procedures. Provide account provisioning, status activation/deactivation, password reset, workspace invitation/access management, and authorized workspace oversight. Do not show a global leader badge. Do not use role checks only in React; every mutation and sensitive query must use a leader or workspace-manager procedure on the server. Add confirmations for deactivation and password reset. Test that standard members receive FORBIDDEN for all Team Access procedures.
```

### 9. UI quality pass

```text
Audit every Aadhavaan screen against docs/UI_SPEC.md. Replace any misleading sample content with clearly labelled development placeholder states or live data. Ensure dark and light themes are coherent. Add responsive behavior at 375px and desktop. Check focus management, keyboard navigation, aria labels, color contrast, errors, empty states, and reduced motion. Keep animations under 300ms and use transform/opacity only. Capture desktop and mobile screenshots after changes.
```

### 10. Release checks

```text
Run pnpm check and pnpm test. Add regression tests for: permanent usernames; private email payload; leader-only Team Access; workspace membership; temporary-message expiry; Panda owner-only access and 20-second duration; CMRIT College/Unknown classification; and file size/type limits. Review todo.md and mark only completed items. Update docs/BUILD_STATUS.md with truth, regenerate the source archive excluding node_modules/.git/.manus-logs, save a project checkpoint, and publish only after owner approval.
```

## Safety checklist for every coding step

| Area | Required rule |
| --- | --- |
| Authentication | Passwords are hashed; sessions are HttpOnly; do not leak username validity through reset responses. |
| Authorization | Enforce leader/workspace/room permission on the server, not only in the UI. |
| Privacy | No exact location persistence; public payload has no email; private files/Panda/calls remain private. |
| Storage | Files go to S3; database stores metadata only; enforce 10 MB and MIME allowlist server-side. |
| Retention | Temporary messages use exact 24-hour expiry and the platform schedule; project materials remain retained. |
| Calls | Do not issue provider room access before workspace membership verification. |
| UI | Never show a leader badge globally; display neutral oversight notice only in authorized workspace context. |
| Testing | Add a focused Vitest regression test for every security or retention rule. |

## Required handoff files

Keep these documents current: `PROJECT_BRIEF.md`, `UI_SPEC.md`, `SAFETY_AND_PRIVACY.md`, `SETUP.md`, `BUILD_STATUS.md`, `ANTIGRAVITY_PROMPTS.md`, this build pack, and `todo.md`. The source archive must exclude dependencies, build output, logs, local environment files, and credentials.
