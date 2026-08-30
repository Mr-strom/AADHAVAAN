# Aadhavaan — Complete Product Brief

## Product purpose

**Aadhavaan** is an invite-only collaboration application for a private community that runs several project teams and workspaces. It is designed for hackathon teams and similar working groups that need organized discussion, retained project context, controlled access, lightweight project coordination, and a calm place to build.

The product is not a public social network and should not become a generic Discord clone. The design principle is: **community conversation can be temporary, while project work keeps its context.**

## User model

| Actor | Identity and access | What they can do |
| --- | --- | --- |
| Community member | A leader provisions the initial account. Username is permanent; display name may change. | Use community conversation, private/group chats, profiles, workspaces they belong to, and private Panda notes. |
| Workspace member | A community member who has been invited into one project workspace. | Join the workspace work discussion, share materials, work on tasks, participate in workspace calls, and use Croc/Panda/Slot. |
| Leader | A provisioned member with leader permission; not visibly labelled across the product. | Provision/reset/deactivate accounts, manage access, inspect authorized workspace activity, and join a workspace as an ordinary visible participant when invited. |
| Authorized workspace overseer | A leader looking at a workspace without joining it. | Read only authorized workspace activity. They must not see private chats, personal device storage, private Panda folders, or calls. |

## Identity and account rules

The first leader signs in through the owner flow and creates the initial permanent username/password. Leaders create other accounts. Passwords are stored as strong hashes, not plain text. Password reset requests do not reveal whether a username exists. Leaders can reset or deactivate accounts. Public or workspace UI must never expose a leader badge simply because a member is a leader.

## Community and workspace model

There is one private community containing many members. The community supports General chat, announcements, notifications, groups, private conversations, presence, reactions, stickers, sound choices, and broad status. A project workspace is separate from general community conversation and has its own member list, work discussion, groups, files, tasks, decisions, GitHub context, call tools, and history.

| Content area | Retention | Privacy |
| --- | --- | --- |
| Community / group / private temporary messages | Visible for 24 hours from creation, then physically cleaned by the scheduled job. | Access is restricted to conversation participants. |
| Project workspace messages | Retained with the project. | Workspace members and authorized workspace oversight only. |
| Project files and Markdown | Retained until project deletion. Maximum 10 MB per file. | Workspace membership required. |
| Pins | A decision pin remains only for 10 minutes, 24 hours, or 2 days, according to the selected duration. | Workspace membership required. |
| Panda notes | Private to the recording member, in that member’s Panda folder. | Never included in leader oversight or other members’ file views. |
| Local personal storage | Stays on a member’s device; Aadhavaan gives guidance only. | Never sent to workspace or leader storage. |

## CMRIT Bengaluru status

The only configured automatic status is campus-only **CMRIT Bengaluru**. The browser requests location permission. It compares the live position with an on-device campus boundary and sends only `college` or `unknown` to the server. Exact coordinates must never be stored, shown, logged, or shared. When permission is denied, unavailable, or times out, the UI explains that the visible status remains Unknown.

## Workspace call tools

Calls are workspace-only. A full audio/video transport provider is a separate future integration and must authorize every caller against the workspace membership table.

| Tool | Purpose | Fixed boundary |
| --- | --- | --- |
| Croc | A member’s short personal clip. | 20 seconds. |
| Panda | A 20-second English voice note captured in the workspace call, transcribed and stored in the owner’s private Panda folder. | Exactly 20 seconds; owner-private; English only. |
| Slot | In-call text conversation. | Visible only to people in the current workspace call. |

## Non-negotiable privacy rules

- Do not display a leader badge in ordinary community, profile, or workspace UI.
- Do not let leaders inspect private chats, calls, local-device files, or Panda folders.
- Do not store raw passwords, exact coordinates, call recordings by default, or unbounded file bytes in the database.
- Do not return a member’s email in public member lists. It belongs only in the authenticated member’s self-profile payload.
- Do not claim an automatic Home status. Aadhavaan currently supports only CMRIT campus-only College/Unknown status.
- Do not make project data expire with temporary community chat.

## Definition of a production-complete build

Before calling the product production-complete, every UI control that changes data must be wired to a protected server procedure; leader-only controls must be permission-gated on the server; private/group conversation membership must be persisted; file deletion and workspace deletion rules must be implemented; the live-call provider must be selected and authorized; the cleanup job must be monitored; and the UI must be tested on desktop and Android browser widths.
