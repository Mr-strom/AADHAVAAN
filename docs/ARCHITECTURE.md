# Aadhavaan Architecture

## Product boundary

Aadhavaan has one private community containing multiple project-named workspaces. A community membership does **not** automatically grant workspace membership. Every workspace has its own membership list, and invited leaders become visible normal participants in that workspace. Leaders acting only in an oversight capacity must not appear globally as leaders.

```text
Browser client
  ├─ Field Notes responsive UI (light / dark)
  ├─ tRPC client
  ├─ user-consented location and audio capture
  └─ local device-folder guidance

Express + tRPC server
  ├─ private member sessions and leader permissions
  ├─ workspace membership checks
  ├─ message, task, pin, and profile procedures
  ├─ Panda upload and English transcription flow
  └─ scheduled cleanup endpoint after production deployment

MySQL / TiDB metadata database       S3 object storage
  ├─ accounts and memberships          ├─ retained workspace files
  ├─ chats, tasks, pins, and rooms     └─ private Panda audio clips
  └─ file and Panda metadata
```

## Access model

The existing platform `users` table supports owner bootstrap through Manus OAuth. Aadhavaan uses its own `aadhavaan_members` table for the requested invite-only username/password system.

| Identity | Can do | Cannot do |
| --- | --- | --- |
| Community member | Use permitted community rooms, create a workspace, invite workspace participants, edit their display profile, manage their own password, create Panda notes in joined workspaces | Change permanent username, access another member’s private chats or Panda folder, enter unrelated workspaces |
| Workspace manager | Invite members to that workspace | Provision accounts or manage unrelated workspaces unless separately authorized |
| Leader | Provision accounts, reset passwords, activate/deactivate members, review authorized workspace activity, access every workspace | Globally expose a leader badge, read private conversations, private device folders, Panda folders, or calls without joining as a normal workspace participant |

Every member session is a seven-day, HTTP-only signed cookie. Passwords use salted `scrypt` hashes and constant-time verification. The application must continue to avoid storing raw passwords, user credentials, media bytes, or location coordinates in application logs.

## Conversation and retention model

`aadhavaan_chat_rooms` and `aadhavaan_chat_room_members` hold the membership boundary for group and private conversations. A community room is shared by the private community. Each workspace also receives a work room when created.

| Content | Storage location | Visibility | Retention |
| --- | --- | --- | --- |
| Community, group, and private chat | `aadhavaan_messages` | Participants only | `expiresAt = createdAt + 24 hours` |
| Workspace discussion and threads | `aadhavaan_messages` | Workspace members and authorized leaders | Retained with the workspace/project |
| Decision pin | `aadhavaan_message_pins` | Workspace members | Exactly 10 minutes, 24 hours, or 2 days |
| Task | `aadhavaan_tasks` | Workspace members | Retained with the workspace/project |
| Shared project material | S3 + `aadhavaan_workspace_files` | Workspace members | Retained until project deletion |
| Panda clip and transcript | S3 + `aadhavaan_panda_notes` | Clip owner only | Private Panda folder retention; user-controlled deletion pass still required |

The active read queries exclude expired temporary messages. Physical deletion must be performed by a protected Heartbeat endpoint after the site is deployed. Never use `setInterval` or an in-process timer for cleanup.

## Panda note flow

1. The client records a workspace-call clip with a hard 20-second maximum.
2. The client validates the audio MIME type and size before upload.
3. The server saves the audio only beneath `members/{memberId}/panda/` in S3.
4. The server requests English transcription.
5. The server stores metadata and text only after the transcription reports English.
6. The Panda folder query is always scoped to `ownerMemberId = current member`.

Panda is **not** a whole-call recorder. It is not available in general community calling, and it must never become a leader surveillance path.

## Location model

The UI shows a broad `Home`, `College`, or `Unknown` status. Exact latitude/longitude, street address, and location history must never be shared with community members or displayed to leaders.

The browser needs explicit location permission. Correct automatic classification requires a member-configured Home boundary and a leader-configured college geofence or campus list. Until those settings exist, use `Unknown`, never guess or fake a Home/College label.

## Core modules

| Module | Server location | Main responsibility |
| --- | --- | --- |
| Account access | `server/routers/account.ts` | Secure member login, bootstrap, profile, password, and leader account controls |
| Collaboration | `server/routers/collaboration.ts` | Workspace, chat, task, pin, search, and Panda policies |
| Storage | `server/storage.ts` | Secure object upload and signed serving |
| Voice transcription | `server/_core/voiceTranscription.ts` | English Panda transcription service wrapper |
| UI shell | `client/src/pages/Home.tsx` | Field Notes access, community, workspace, profile, settings, Team Access, and call surfaces |
| Global visual system | `client/src/index.css` | Field Notes tokens, responsive layout, accessibility focus, and reduced-motion-aware motion |
