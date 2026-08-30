# Aadhavaan UI Specification — Field Notes System

## Visual character

The approved visual direction is **Field Notes**: calm charcoal navigation, warm paper surfaces, forest-green actions, sage support accents, and amber attention states. It must feel like a thoughtful developer notebook rather than an AI chatbot, a glowing gaming server, or a generic glass-card dashboard.

| Token | Light value | Dark intent | Use |
| --- | --- | --- | --- |
| Ink | `#202522` | Almost-black with a green cast | Navigation, primary text, dense work areas |
| Paper | `#F4EBDD` | Charcoal page surface | Main canvas and cards |
| Forest | `#1E6B57` | Softened green | Primary action, active workspace, positive status |
| Sage | `#DDE7DF` | Muted green-gray | Quiet fills and secondary tiles |
| Amber | `#F2B84B` | Warm amber | @mentions, calls, temporary attention, progress highlights |
| Line | `rgba(32,37,34,.12)` | Low-contrast light line | Rules, notes, dividers |

## Typography and spacing

Use a warm editorial display face for large page titles, with a crisp monospace or technical sans for labels, metadata, code, and numeric detail. Body copy must remain highly readable. Do not use more than two type families. Rounded corners should be modest; cards feel like paper objects, not inflated bubbles. Use soft shadows sparingly and favor clear hierarchy over decoration.

## Shared shell

Desktop has a narrow dark rail for Community, Workspaces, Settings, Help, and user controls; a workspace sidebar when workspaces are open; a main working canvas; and an optional right context panel. Android uses a compact top bar plus a bottom sheet or slide-in drawer. Keep navigation keyboard-accessible and show clear focus rings.

## Screen inventory

| Screen | Core hierarchy | Required interactions |
| --- | --- | --- |
| Access | Brand statement on ink panel; compact invite-only login card on paper. | Username/password, visibility toggle, reset request, first-leader setup. |
| Community | Conversation list, General/Announcements, active conversation, online/status context. | Send temporary message, reactions, stickers, mention, search, sound preview. |
| Workspaces | Project cards, progress, activity, members, hackathon countdown. | Create workspace, open workspace, invite members. |
| Workspace | Work chat center; work channels left; files/tasks/GitHub/people context right. | Send retained work message, attach a permitted file, create thread/task/pin, open call. |
| Profile | Display details, permanent username lock, GitHub/LinkedIn, broad campus status, local-storage guidance, Panda folder. | Save profile, request location, open safe storage guidance. |
| Settings | Sound matrix, volume, focus mode, theme, motion, campus-status explanation. | Toggle theme/focus/reduced motion; preview sound labels. |
| Team Access | Account table and workspace access. Never available to a standard member. | Create, reset, deactivate, activate, invite into workspace, open read-only workspace context. |
| Workspace Call | Participating members, audio activity, call controls, Croc/Panda/Slot. | Record 20-second clips only, open Slot, end call. |

## Motion system

Use motion to clarify cause and effect, not to decorate. Typical transitions are 120–240 ms with a crisp ease-out. Do not animate command-palette shortcuts. The voice waveform can pulse while someone speaks. A card can lift by one or two pixels on hover. Drawers and panels should slide from the triggering edge. Respect `prefers-reduced-motion` and the user’s Reduce motion toggle.

## State design

Every data surface needs loading, empty, success, error, and permission-denied states. Never leave a white/cream blank screen without context. For offline or unavailable data, retain the shell and show a concise Field Notes message explaining what happened and what a member can do next.

## UI acceptance checklist

- The same hierarchy reads clearly at desktop and 375px mobile widths.
- Ink-on-paper and paper-on-ink text meet readable contrast.
- The permanent username is visibly locked, while display details are editable.
- The privacy boundary is shown neutrally; it does not use alarming language.
- Only broad College/Unknown status is shown; no latitude, longitude, street, or mini-map is exposed.
- Leader-only areas disappear for members and return server-side forbidden errors if called directly.
