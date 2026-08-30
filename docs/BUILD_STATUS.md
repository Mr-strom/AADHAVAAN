# Aadhavaan Build Status

## Completed foundation

The first build has a polished Field Notes responsive UI for private access, community collaboration, workspace overview/detail, project files/code/tasks/pins/search surfaces, profile/private storage, Panda folder, notifications, Team Access, and workspace calls. The server includes private member-session helpers, password hashing, leader permission middleware, a collaboration schema, account procedures, workspace procedures, private/group/community conversation contracts, retained workspace contracts, and Panda upload/transcription safeguards. Core member login, leader management, profile persistence, campus status, community messages, workspace creation, workspace messages, protected workspace file uploads, and Panda capture have live client/server paths.

The schema is applied and the project type check and Vitest suite pass. The production project-level Heartbeat cleanup job is active: `aadhavaan-temporary-chat-cleanup` (`task_uid: 2aU2ukWvgnERV6VVvhLthY`), scheduled hourly at minute 05 UTC and calling the authenticated `POST /api/scheduled/cleanup-temporary-chat` endpoint.

## Deliberately pending integration work

The following must be completed before describing the product as a fully live production collaboration service:

| Area | Why it remains pending | Next source of truth |
| --- | --- | --- |
| UI-to-server wiring | The polished first-pass UI still contains sample development content in several screens | `client/src/pages/Home.tsx` plus the existing account/collaboration routers |
| Shared file uploads | A protected workspace attach control now uploads accepted files up to 10 MB, then lists the retained items | Add richer file previews, download analytics, and deletion UI |
| Browser Panda recording | A 20-second MediaRecorder capture is connected to the protected English transcription and private Panda-folder path | Test microphone permission and audio quality on target devices |
| Physical 24-hour deletion | Expired temporary messages are filtered at read-time and removed by the active hourly Heartbeat job | Review job runs from the project schedule dashboard |
| Automatic Home/College | CMRIT Bengaluru campus-only detection uses browser permission and stores only College or Unknown | Update the configured boundary only if the campus changes |
| Live calls | UI is implemented, but authenticated WebRTC/external provider selection remains a product integration | Choose provider, then add workspace room authorization |

> **Handoff principle:** No hidden claims. If an item is shown visually but not connected to persistent server behavior yet, label it as a development interface until its associated continuation prompt and tests are completed.

## Published UI audit

The published Aadhavaan access screen was checked on the live domain after deployment. The first visual capture occurred before the client application had completed loading; a follow-up page view rendered the expected Field Notes access screen and controls. If users experience an initially blank cream page, allow the first cold-start request to finish and then refresh once. No browser-console error was observed during this check.

The development preview was also checked after the member-session gate repair. A visitor with no Aadhavaan member cookie now reaches the invite-only access screen rather than receiving the previous uncaught `Sign in with your Aadhavaan account to continue` query error. The browser console was clean during the verification.
