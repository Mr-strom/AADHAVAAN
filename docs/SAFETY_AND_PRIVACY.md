# Aadhavaan Safety and Privacy Rules

## Non-negotiable rules

1. **Invite-only access.** Do not add public signup, public workspace listings, or open share links. New member accounts are created by authorized leaders.
2. **Permanent usernames.** A member may edit display details and change their password, but not their permanent username.
3. **Least privilege.** All room, workspace, file, task, pin, and Panda operations must verify the requesting member’s membership before returning data or performing a mutation.
4. **Hidden leader status.** Never render a global leader badge, public leader directory, or supervisory presence indicator. An invited leader appears as a normal member inside the workspace they joined.
5. **Private stays private.** Leaders must not access private chats, private device files, Panda folders, or calls unless the user explicitly shares material in a workspace.
6. **No raw secrets.** Hash passwords with a modern adaptive password hash; use HTTP-only signed session cookies; never log or display passwords, sessions, or private S3 keys.
7. **No fake community content.** Do not fabricate user reviews, ratings, testimonials, security statements, or claimed activity. Use clearly marked sample/development records only.
8. **Temporary chat must truly expire.** Temporary messages disappear from normal reads after 24 hours. Configure a production cleanup job to remove expired records without touching workspace history.
9. **Panda is limited.** Accept only 20-second English notes generated within a workspace-call flow. Reject non-English transcripts and do not save them into the Panda folder.
10. **Location is broad and consented.** Ask for browser permission. Do not disclose exact coordinates, location history, address, or a live map pin to members or leaders.

## File safety rules

Shared workspace files must be uploaded through the server, stored in S3, and represented by metadata in the database. Enforce a **10 MB maximum file size** before upload. Validate filename, MIME type, size, workspace membership, and intended file kind server-side.

Personal local folders are device guidance, not shared cloud folders. Browsers cannot create a user’s physical folders without their explicit action and permission; do not pretend otherwise. The private Panda folder in the application is server-side metadata and storage, scoped to the owning member.

## Call safety rules

Calls are limited to workspace members. Do not add general community calls. A later real-time implementation must use authenticated room tokens, per-workspace room IDs, participant authorization, microphone/camera permission prompts, and a visibly clear leave/end control.

Slot is temporary in-call text. Croc is a personal 20-second clip. Panda is a private 20-second English note. None of these tools may silently record a call or send media to an administrator.

## Required tests before release

| Test | Expected result |
| --- | --- |
| Member requests another workspace’s messages | `FORBIDDEN` |
| Leader views a private chat/Panda record without explicit sharing | `FORBIDDEN` |
| Expired temporary message is queried | Not returned |
| Workspace message is queried after 24 hours | Returned unless the project was deleted |
| Panda duration is not exactly 20 seconds | Rejected |
| Panda language is not English | Rejected and not persisted |
| File is larger than 10 MB | Rejected before S3 upload |
| Username-change request | Rejected |
| Deactivated member session | Cannot access protected procedures |

> If a requirement conflicts with these privacy boundaries, stop and obtain an explicit product decision before implementing it.
