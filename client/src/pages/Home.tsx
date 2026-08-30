import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { isWithinCmritCampus } from "@shared/campus";
import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  FileCode2,
  FolderOpen,
  Github,
  Hash,
  Home as HomeIcon,
  LayoutGrid,
  Leaf,
  Link2,
  LockKeyhole,
  MapPin,
  Menu,
  MessageCircle,
  Mic,
  MoreHorizontal,
  PanelLeft,
  Paperclip,
  Pin,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Section = "community" | "workspaces" | "profile" | "settings" | "team";
type CampusState = "idle" | "checking" | "college" | "outside" | "denied" | "unavailable" | "timeout";

type ActiveRoom = {
  id: number;
  name: string;
  type: "community" | "group" | "private";
};

function Avatar({ initials, tone = "forest", small = false }: { initials: string; tone?: string; small?: boolean }) {
  return <span className={`avatar avatar-${tone} ${small ? "avatar-small" : ""}`}>{initials}</span>;
}

function getInitials(name: string): string {
  if (!name) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Brand() {
  return (
    <div className="brand" aria-label="Aadhavaan home">
      <span className="brand-mark"><Leaf size={21} strokeWidth={1.8} /></span>
      <span>Aadhavaan</span>
    </div>
  );
}

function AccessGate({ onEnter }: { onEnter: () => void }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [resetRequested, setResetRequested] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupName, setSetupName] = useState("");
  const { isAuthenticated: platformAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const loginMutation = trpc.account.login.useMutation({
    onSuccess: async () => {
      await utils.account.session.invalidate();
      await utils.account.current.invalidate();
      onEnter();
    },
  });

  const resetMutation = trpc.account.requestPasswordReset.useMutation({
    onSuccess: () => setResetRequested(true),
  });

  const bootstrapMutation = trpc.account.bootstrapFirstLeader.useMutation({
    onSuccess: async () => {
      setSetupOpen(false);
      await utils.account.session.invalidate();
      await utils.account.current.invalidate();
      onEnter();
    },
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    loginMutation.mutate({ username, password });
  };

  return (
    <main className="access-page">
      <section className="access-story" aria-hidden="true">
        <Brand />
        <div className="story-content">
          <p className="eyebrow">Private collaboration, clearly made</p>
          <h1>Focus.<br />Build.<br /><em>Ship.</em></h1>
          <div className="story-sketch">
            <div className="sketch-card sketch-card-back">PROJECT<br />ORION</div>
            <div className="sketch-card sketch-card-front">
              <span>TEAM NOTES</span>
              <b>Project context lives together.</b>
              <i>→ workspaces<br />→ shared files<br />→ clear decisions</i>
            </div>
          </div>
        </div>
        <p className="story-footer">Aadhavaan is for invited communities and focused project work.</p>
      </section>
      <section className="access-form-wrap">
        <form className="access-card" onSubmit={submit}>
          <span className="access-leaf"><Leaf size={32} /></span>
          <p className="eyebrow">Invite-only team workspace</p>
          <h2>Welcome to Aadhavaan</h2>
          <p className="access-subtitle">Use the permanent username and password provided by your team.</p>
          <label>
            Username
            <input required autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} placeholder="Enter your username" />
          </label>
          <label>
            Password
            <span className="password-field">
              <input required type={passwordVisible ? "text" : "password"} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" />
              <button type="button" onClick={() => setPasswordVisible(value => !value)} aria-label="Toggle password visibility"><CircleHelp size={16} /></button>
            </span>
          </label>
          <button className="primary-action" type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Checking access…" : <>Enter Aadhavaan <span>→</span></>}
          </button>
          <p className="access-note"><ShieldCheck size={15} /> Leader-managed private access</p>
          <button className="subtle-link" type="button" onClick={() => resetMutation.mutate({ username })} disabled={!username || resetMutation.isPending}>
            Need a password reset?
          </button>
          {loginMutation.error ? <p className="access-error" role="alert">{loginMutation.error.message}</p> : null}
          {resetMutation.error ? <p className="access-error" role="alert">{resetMutation.error.message}</p> : null}
          {resetRequested ? (
            <p className="reset-feedback" role="status">
              If an active account exists with that permanent username, your reset request has been logged. A team leader can fulfill your reset from Team Access.
            </p>
          ) : null}
          <div className="first-leader-link">
            <span>Starting a new private community?</span>
            <button type="button" onClick={() => { if (platformAuthenticated) setSetupOpen(value => !value); else startLogin(); }}>
              {platformAuthenticated ? "Set up first leader" : "Leader sign-in"}
            </button>
          </div>
          {setupOpen ? (
            <div className="first-leader-form">
              <b>Set up the first leader account</b>
              <input value={setupName} onChange={event => setSetupName(event.target.value)} placeholder="Leader display name" />
              <input value={username} onChange={event => setUsername(event.target.value)} placeholder="Permanent username" />
              <input value={password} onChange={event => setPassword(event.target.value)} type="password" placeholder="Set a password (10+ characters)" />
              <button type="button" className="primary-action" onClick={() => bootstrapMutation.mutate({ displayName: setupName, username, password })} disabled={bootstrapMutation.isPending}>
                {bootstrapMutation.isPending ? "Preparing…" : "Create first leader"}
              </button>
              {bootstrapMutation.error ? <p className="access-error" role="alert">{bootstrapMutation.error.message}</p> : null}
            </div>
          ) : null}
        </form>
      </section>
    </main>
  );
}

function CommunityPanel({
  activeRoom,
  onSelectRoom,
  onOpenCreateGroup,
  onOpenCreatePrivate,
}: {
  activeRoom: ActiveRoom | null;
  onSelectRoom: (room: ActiveRoom) => void;
  onOpenCreateGroup: () => void;
  onOpenCreatePrivate: () => void;
}) {
  const roomsQuery = trpc.collaboration.conversations.list.useQuery(undefined, { retry: false });
  const communityRoomQuery = trpc.collaboration.community.room.useQuery(undefined, { retry: false });

  const groupRooms = useMemo(() => {
    return roomsQuery.data?.filter(r => r.type === "group") ?? [];
  }, [roomsQuery.data]);

  const privateRooms = useMemo(() => {
    return roomsQuery.data?.filter(r => r.type === "private") ?? [];
  }, [roomsQuery.data]);

  return (
    <aside className="community-panel">
      <div className="panel-title">
        <span>Announcements</span>
      </div>
      <article className="announcement-card">
        <Pin size={15} />
        <div>
          <b>Roadmap &amp; Welcome</b>
          <p>Welcome to Aadhavaan. Keep the context, focus, and ship together.</p>
          <small>Community · Invite-only</small>
        </div>
      </article>

      <div className="panel-title groups-title">
        <span>Spaces</span>
      </div>
      <div className="group-list">
        {communityRoomQuery.data ? (
          <button
            className={`group-row ${activeRoom?.type === "community" ? "group-row-active" : ""}`}
            onClick={() => onSelectRoom({ id: communityRoomQuery.data.id, name: "General", type: "community" })}
          >
            <Hash size={16} />
            <span>
              <b>#General</b>
              <small>Community-wide</small>
            </span>
            <i className="status-dot status-green" />
          </button>
        ) : null}
      </div>

      <div className="panel-title groups-title">
        <span>Groups</span>
        <button aria-label="Create group" onClick={onOpenCreateGroup} title="Create new group">
          <Plus size={16} />
        </button>
      </div>
      <div className="group-list">
        {groupRooms.map(group => (
          <button
            className={`group-row ${activeRoom?.id === group.id ? "group-row-active" : ""}`}
            key={group.id}
            onClick={() => onSelectRoom({ id: group.id, name: group.name || "Group", type: "group" })}
          >
            <Users size={16} />
            <span>
              <b>{group.name}</b>
              <small>Group conversation</small>
            </span>
            <i className="status-dot status-sage" />
          </button>
        ))}
        {!groupRooms.length ? <p className="chat-state" style={{ margin: "6px 0", padding: "8px" }}>No group chats yet.</p> : null}
      </div>

      <div className="panel-title groups-title">
        <span>Private chats</span>
        <button aria-label="New private chat" onClick={onOpenCreatePrivate} title="Start new private chat">
          <Plus size={16} />
        </button>
      </div>
      <div className="private-list">
        {privateRooms.map(room => (
          <button
            className={`private-row ${activeRoom?.id === room.id ? "group-row-active" : ""}`}
            key={room.id}
            onClick={() => onSelectRoom({ id: room.id, name: room.name || "Private chat", type: "private" })}
          >
            <Avatar initials="DM" tone="sage" small />
            <span>
              <b>{room.name || `Chat #${room.id}`}</b>
              <small>Private · 24h</small>
            </span>
            <i className="online-dot" />
          </button>
        ))}
        {!privateRooms.length ? <p className="chat-state" style={{ margin: "6px 0", padding: "8px" }}>No private chats yet.</p> : null}
      </div>
    </aside>
  );
}

function CommunityView({ onWorkspace }: { onWorkspace: () => void }) {
  const [draft, setDraft] = useState("");
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showPrivateModal, setShowPrivateModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [privateMemberId, setPrivateMemberId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const generalRoomQuery = trpc.collaboration.community.room.useQuery(undefined, { retry: false });
  const communityMembersQuery = trpc.collaboration.community.listMembers.useQuery(undefined, { retry: false });

  const [activeRoom, setActiveRoom] = useState<ActiveRoom | null>(null);

  useEffect(() => {
    if (generalRoomQuery.data && !activeRoom) {
      setActiveRoom({ id: generalRoomQuery.data.id, name: "General", type: "community" });
    }
  }, [generalRoomQuery.data?.id]);

  const isGeneral = activeRoom?.type === "community";
  const currentRoomInput = useMemo(() => ({ roomId: activeRoom?.id ?? 0 }), [activeRoom?.id]);

  const generalMessagesQuery = trpc.collaboration.community.listMessages.useQuery(
    currentRoomInput,
    { enabled: Boolean(isGeneral && activeRoom?.id), retry: false }
  );

  const conversationMessagesQuery = trpc.collaboration.conversations.listMessages.useQuery(
    currentRoomInput,
    { enabled: Boolean(!isGeneral && activeRoom?.id), retry: false }
  );

  const activeMessages = isGeneral ? generalMessagesQuery.data : conversationMessagesQuery.data;
  const isLoading = isGeneral ? generalMessagesQuery.isLoading : conversationMessagesQuery.isLoading;

  const sendGeneralMutation = trpc.collaboration.community.sendMessage.useMutation({
    onSuccess: async () => {
      setDraft("");
      await utils.collaboration.community.listMessages.invalidate(currentRoomInput);
    },
  });

  const sendConversationMutation = trpc.collaboration.conversations.sendMessage.useMutation({
    onSuccess: async () => {
      setDraft("");
      await utils.collaboration.conversations.listMessages.invalidate(currentRoomInput);
    },
  });

  const createGroupMutation = trpc.collaboration.conversations.createGroup.useMutation({
    onSuccess: async room => {
      setShowGroupModal(false);
      setGroupName("");
      setSelectedMemberIds([]);
      await utils.collaboration.conversations.list.invalidate();
      if (room) setActiveRoom({ id: room.id, name: room.name || "Group", type: "group" });
    },
  });

  const createPrivateMutation = trpc.collaboration.conversations.createPrivate.useMutation({
    onSuccess: async room => {
      setShowPrivateModal(false);
      setPrivateMemberId(null);
      await utils.collaboration.conversations.list.invalidate();
      if (room) setActiveRoom({ id: room.id, name: room.name || "Private chat", type: "private" });
    },
  });

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || !activeRoom?.id) return;
    if (isGeneral) {
      sendGeneralMutation.mutate({ roomId: activeRoom.id, body: draft.trim() });
    } else {
      sendConversationMutation.mutate({ roomId: activeRoom.id, body: draft.trim() });
    }
  };

  const isSending = sendGeneralMutation.isPending || sendConversationMutation.isPending;
  const sendError = sendGeneralMutation.error || sendConversationMutation.error;

  return (
    <div className="triple-layout community-layout">
      <CommunityPanel
        activeRoom={activeRoom}
        onSelectRoom={room => setActiveRoom(room)}
        onOpenCreateGroup={() => setShowGroupModal(true)}
        onOpenCreatePrivate={() => setShowPrivateModal(true)}
      />

      <section className="chat-column">
        <header className="view-heading">
          <div>
            <div className="heading-kicker">
              {isGeneral ? <Hash size={18} /> : <Users size={18} />} {isGeneral ? "Community Space" : "Conversation"}
            </div>
            <h1>{activeRoom?.name ?? "General"}</h1>
            <p>Temporary conversations in this space expire 24 hours after sending.</p>
          </div>
          <div className="heading-actions">
            <button title="Pinned content"><Pin size={17} /></button>
            <button title="Sound settings"><Volume2 size={17} /></button>
          </div>
        </header>

        <div className="supervision-notice" style={{ margin: "0 18px 8px" }}>
          <ShieldCheck size={15} />
          <span>Messages here are temporary and clear after 24 hours. Project work and shared materials in Workspaces are retained.</span>
        </div>

        <div className="chat-feed">
          {isLoading ? <p className="chat-state">Loading messages…</p> : null}
          {activeMessages?.map(({ message, author }) => (
            <article className="message" key={message.id}>
              <Avatar initials={getInitials(author.displayName)} tone="sage" />
              <div className="message-content">
                <div className="message-meta">
                  <b>{author.displayName}</b>
                  <time>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                  <span className="tag-pill tag-gray" style={{ fontSize: "8px", marginLeft: "auto" }}>24h temporary</span>
                </div>
                <p>{message.body}</p>
              </div>
            </article>
          ))}
          {activeMessages && !activeMessages.length && !isLoading ? (
            <p className="chat-state">No messages in this space yet. Temporary messages clear after 24 hours.</p>
          ) : null}
        </div>

        <form className="message-composer" onSubmit={sendMessage}>
          <input
            value={draft}
            onChange={event => setDraft(event.target.value)}
            placeholder={`Message #${activeRoom?.name || "General"}`}
            aria-label={`Message ${activeRoom?.name || "General"}`}
          />
          <button type="submit" className="send-button" aria-label="Send message" disabled={isSending || !activeRoom?.id}>
            <Send size={17} />
          </button>
        </form>
        {sendError ? <p className="composer-error" role="alert">{sendError.message}</p> : null}
      </section>

      <aside className="context-panel">
        <div className="context-tabs">
          <button className="active">Community Members</button>
        </div>
        <div className="context-section">
          <div className="section-line">
            <h3>Active members <span>{communityMembersQuery.data?.length ?? 0}</span></h3>
          </div>
          <div className="people-grid">
            {communityMembersQuery.data?.map(person => (
              <button key={person.id} onClick={() => { setPrivateMemberId(person.id); setShowPrivateModal(true); }}>
                <Avatar initials={getInitials(person.displayName)} tone={person.location === "college" ? "forest" : "sage"} />
                <span>{person.displayName}</span>
                <small><MapPin size={11} /> {person.location === "college" ? "College" : person.location === "home" ? "Home" : "Unknown"}</small>
              </button>
            ))}
          </div>
        </div>
        <button className="switch-workspace" onClick={onWorkspace}>
          <LayoutGrid size={17} /> Open Workspaces
        </button>
      </aside>

      {showGroupModal ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="dialog-header">
              <h2>Create Group Chat</h2>
              <button className="dialog-close" onClick={() => setShowGroupModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={event => { event.preventDefault(); if (groupName.trim()) createGroupMutation.mutate({ name: groupName.trim(), memberIds: selectedMemberIds }); }}>
              <div className="dialog-body">
                <label>
                  Group Name
                  <input required value={groupName} onChange={event => setGroupName(event.target.value)} placeholder="e.g. Core Team" />
                </label>
                <label>
                  Select Participants
                  <div style={{ maxHeight: "160px", overflowY: "auto", border: "1px solid var(--line)", borderRadius: "7px", padding: "8px" }}>
                    {communityMembersQuery.data?.map(member => (
                      <label key={member.id} style={{ display: "flex", alignItems: "center", gap: "8px", textTransform: "none", fontWeight: "normal", fontSize: "12px", padding: "4px 0" }}>
                        <input
                          type="checkbox"
                          checked={selectedMemberIds.includes(member.id)}
                          onChange={e => {
                            if (e.target.checked) setSelectedMemberIds(prev => [...prev, member.id]);
                            else setSelectedMemberIds(prev => prev.filter(id => id !== member.id));
                          }}
                          style={{ width: "auto" }}
                        />
                        {member.displayName} ({member.username})
                      </label>
                    ))}
                  </div>
                </label>
              </div>
              <div className="dialog-actions">
                <button type="button" className="secondary-action" onClick={() => setShowGroupModal(false)}>Cancel</button>
                <button type="submit" className="primary-action" disabled={createGroupMutation.isPending || !selectedMemberIds.length}>
                  {createGroupMutation.isPending ? "Creating…" : "Create Group"}
                </button>
              </div>
              {createGroupMutation.error ? <p className="composer-error" role="alert">{createGroupMutation.error.message}</p> : null}
            </form>
          </div>
        </div>
      ) : null}

      {showPrivateModal ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="dialog-header">
              <h2>Start Private Chat</h2>
              <button className="dialog-close" onClick={() => setShowPrivateModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={event => { event.preventDefault(); if (privateMemberId) createPrivateMutation.mutate({ memberId: privateMemberId }); }}>
              <div className="dialog-body">
                <label>
                  Select Member
                  <select value={privateMemberId ?? ""} onChange={e => setPrivateMemberId(Number(e.target.value))} required>
                    <option value="">Select a community member…</option>
                    {communityMembersQuery.data?.map(member => (
                      <option key={member.id} value={member.id}>{member.displayName} (@{member.username})</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="dialog-actions">
                <button type="button" className="secondary-action" onClick={() => setShowPrivateModal(false)}>Cancel</button>
                <button type="submit" className="primary-action" disabled={createPrivateMutation.isPending || !privateMemberId}>
                  {createPrivateMutation.isPending ? "Starting…" : "Start Private Chat"}
                </button>
              </div>
              {createPrivateMutation.error ? <p className="composer-error" role="alert">{createPrivateMutation.error.message}</p> : null}
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function WorkspaceOverview({ onOpen }: { onOpen: (workspaceId: number) => void }) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const utils = trpc.useUtils();
  const workspacesQuery = trpc.collaboration.workspaces.list.useQuery(undefined, { retry: false });

  const createMutation = trpc.collaboration.workspaces.create.useMutation({
    onSuccess: async workspace => {
      await utils.collaboration.workspaces.list.invalidate();
      setShowCreate(false);
      setName("");
      setDescription("");
      if (workspace) onOpen(workspace.id);
    },
  });

  return (
    <section className="workspace-overview page-scroll">
      <header className="section-header">
        <div>
          <p className="eyebrow">Organized around the work</p>
          <h1>Your workspaces</h1>
          <p>Focused project spaces for people, files, tasks, code, and retained decisions.</p>
        </div>
        <button className="primary-action" onClick={() => setShowCreate(value => !value)}>
          <Plus size={17} /> Create workspace
        </button>
      </header>

      {showCreate ? (
        <form
          className="create-account-card"
          onSubmit={event => {
            event.preventDefault();
            createMutation.mutate({ name, description: description.trim() || null });
          }}
        >
          <label>
            Project name
            <input value={name} onChange={event => setName(event.target.value)} minLength={3} required placeholder="e.g. Project Orion" />
          </label>
          <label>
            Purpose
            <input value={description} onChange={event => setDescription(event.target.value)} placeholder="What will this workspace help you build?" />
          </label>
          <button className="primary-action" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating workspace…" : "Create private workspace"}
          </button>
          {createMutation.error ? <p className="composer-error" role="alert">{createMutation.error.message}</p> : null}
        </form>
      ) : null}

      <section className="countdown-card">
        <span>
          <span className="countdown-icon">⌁</span>
          <span>
            <p className="eyebrow">Next hackathon</p>
            <h2>Hack the North 2026</h2>
            <small>Build together. Keep the context.</small>
          </span>
        </span>
        <div className="countdown-time">
          <span><b>12</b><small>days</small></span>
          <span><b>08</b><small>hrs</small></span>
          <span><b>34</b><small>mins</small></span>
        </div>
      </section>

      <div className="project-grid">
        {workspacesQuery.data?.map(({ workspace }) => (
          <article className="project-card" key={workspace.id}>
            <div className="project-card-top">
              <span className="project-tile forest">{workspace.name.slice(0, 1).toUpperCase()}</span>
              <button title={`Open ${workspace.name}`} onClick={() => onOpen(workspace.id)}>
                <MoreHorizontal size={18} />
              </button>
            </div>
            <h2>{workspace.name}</h2>
            <p>{workspace.description || "A private workspace for focused project collaboration."}</p>
            <div className="project-people">
              <span>Status <b>{workspace.status}</b></span>
            </div>
            <div className="project-activity">
              <span>Retained workspace</span>
              <p>Discussions, files, pins, and tasks are preserved.</p>
            </div>
            <footer>
              <span><ShieldCheck size={15} /> Protected</span>
              <button onClick={() => onOpen(workspace.id)}>Open workspace <span>→</span></button>
            </footer>
          </article>
        ))}
        {workspacesQuery.data && !workspacesQuery.data.length ? (
          <p className="chat-state">No workspaces yet. Create a project workspace to get started.</p>
        ) : null}
      </div>
    </section>
  );
}

function WorkspaceDetail({
  workspaceId,
  onBack,
  onStartCall,
}: {
  workspaceId: number | null;
  onBack: () => void;
  onStartCall: () => void;
}) {
  const [tab, setTab] = useState<"Discussion" | "Members" | "Files" | "Tasks" | "Quick Links">("Discussion");
  const [pinMenu, setPinMenu] = useState(false);
  const [codeMode, setCodeMode] = useState(false);
  const [codeLang, setCodeLang] = useState("typescript");
  const [draft, setDraft] = useState("");
  const [fileError, setFileError] = useState("");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteMemberId, setInviteMemberId] = useState<number | null>(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDetails, setTaskDetails] = useState("");
  const [taskAssigneeId, setTaskAssigneeId] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();

  const messageInput = useMemo(() => ({ workspaceId: workspaceId ?? 0 }), [workspaceId]);

  const workspaceMessagesQuery = trpc.collaboration.messages.listWorkspace.useQuery(messageInput, { enabled: Boolean(workspaceId), retry: false });
  const workspaceFilesQuery = trpc.collaboration.files.list.useQuery(messageInput, { enabled: Boolean(workspaceId), retry: false });
  const workspaceTasksQuery = trpc.collaboration.tasks.list.useQuery(messageInput, { enabled: Boolean(workspaceId), retry: false });
  const workspacePinsQuery = trpc.collaboration.pins.list.useQuery(messageInput, { enabled: Boolean(workspaceId), retry: false });
  const workspaceMembersQuery = trpc.collaboration.workspaces.listMembers.useQuery(messageInput, { enabled: Boolean(workspaceId), retry: false });
  const communityMembersQuery = trpc.collaboration.community.listMembers.useQuery(undefined, { retry: false });

  const sendWorkspaceMessage = trpc.collaboration.messages.sendWorkspace.useMutation({
    onSuccess: async () => {
      setDraft("");
      setCodeMode(false);
      await utils.collaboration.messages.listWorkspace.invalidate(messageInput);
    },
  });

  const uploadFileMutation = trpc.collaboration.files.upload.useMutation({
    onSuccess: async () => {
      setFileError("");
      await utils.collaboration.files.list.invalidate(messageInput);
    },
  });

  const deleteFileMutation = trpc.collaboration.files.delete.useMutation({
    onSuccess: async () => {
      await utils.collaboration.files.list.invalidate(messageInput);
    },
  });

  const pinMutation = trpc.collaboration.pins.create.useMutation({
    onSuccess: async () => {
      setPinMenu(false);
      await utils.collaboration.pins.list.invalidate(messageInput);
    },
  });

  const taskCreateMutation = trpc.collaboration.tasks.create.useMutation({
    onSuccess: async () => {
      setShowTaskModal(false);
      setTaskTitle("");
      setTaskDetails("");
      setTaskAssigneeId(null);
      await utils.collaboration.tasks.list.invalidate(messageInput);
    },
  });

  const taskUpdateStatusMutation = trpc.collaboration.tasks.updateStatus.useMutation({
    onSuccess: async () => {
      await utils.collaboration.tasks.list.invalidate(messageInput);
    },
  });

  const inviteMemberMutation = trpc.collaboration.workspaces.invite.useMutation({
    onSuccess: async () => {
      setShowInviteModal(false);
      setInviteMemberId(null);
      await utils.collaboration.workspaces.listMembers.invalidate(messageInput);
    },
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || !workspaceId) return;
    sendWorkspaceMessage.mutate({
      workspaceId,
      body: draft.trim(),
      codeLanguage: codeMode ? codeLang : null,
    });
  };

  const uploadProjectFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !workspaceId) return;
    if (file.size > 10 * 1024 * 1024) {
      setFileError("Shared project files must be 10 MB or smaller.");
      return;
    }
    const accepted = ["text/plain", "text/markdown", "text/x-markdown", "application/json", "application/pdf", "application/zip", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.presentationml.presentation"] as const;
    if (!accepted.includes(file.type as typeof accepted[number])) {
      setFileError("Use Markdown, text, JSON, PDF, ZIP, PNG, JPG, or PPTX files.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      uploadFileMutation.mutate({
        workspaceId,
        filename: file.name,
        mimeType: file.type as typeof accepted[number],
        kind: file.name.endsWith(".md") ? "markdown" : file.name.endsWith(".ts") || file.name.endsWith(".tsx") || file.name.endsWith(".js") ? "code" : "project_file",
        fileBase64: String(reader.result).split(",")[1] ?? "",
      });
    };
    reader.onerror = () => setFileError("This file could not be prepared for upload.");
    reader.readAsDataURL(file);
  };

  const latestMessageId = workspaceMessagesQuery.data?.[workspaceMessagesQuery.data.length - 1]?.message.id;

  return (
    <div className="workspace-detail triple-layout">
      <aside className="work-panel">
        <button className="back-workspaces" onClick={onBack}>← All workspaces</button>
        <div className="work-panel-title">
          <p className="eyebrow">Project workspace</p>
          <h2>Navigation</h2>
        </div>
        <button className={`work-channel ${tab === "Discussion" ? "active" : ""}`} onClick={() => setTab("Discussion")}>
          <Hash size={16} /> Discussion <span>{workspaceMessagesQuery.data?.length ?? 0}</span>
        </button>
        <button className={`work-channel ${tab === "Members" ? "active" : ""}`} onClick={() => setTab("Members")}>
          <Users size={16} /> Members <span>{workspaceMembersQuery.data?.length ?? 0}</span>
        </button>
        <button className={`work-channel ${tab === "Files" ? "active" : ""}`} onClick={() => setTab("Files")}>
          <FileCode2 size={16} /> Shared Files <span>{workspaceFilesQuery.data?.length ?? 0}</span>
        </button>
        <button className={`work-channel ${tab === "Tasks" ? "active" : ""}`} onClick={() => setTab("Tasks")}>
          <Check size={16} /> Tasks <span>{workspaceTasksQuery.data?.length ?? 0}</span>
        </button>
        <button className={`work-channel ${tab === "Quick Links" ? "active" : ""}`} onClick={() => setTab("Quick Links")}>
          <Pin size={16} /> Pinned &amp; Links <span>{workspacePinsQuery.data?.length ?? 0}</span>
        </button>
      </aside>

      <section className="workspace-chat chat-column">
        <header className="view-heading">
          <div>
            <div className="heading-kicker"><Hash size={18} /> Project workspace</div>
            <h1>{tab}</h1>
            <p>Retained project collaboration for people, files, tasks, and code.</p>
          </div>
          <div className="heading-actions">
            {tab === "Discussion" && latestMessageId ? (
              <button onClick={() => setPinMenu(value => !value)} title="Pin decision from latest message">
                <Pin size={17} />
              </button>
            ) : null}
            <button onClick={onStartCall} title="Start workspace call"><Mic size={17} /></button>
          </div>
        </header>

        {pinMenu && workspaceId && latestMessageId ? (
          <div className="pin-menu">
            <b>Pin latest decision:</b>
            <button onClick={() => pinMutation.mutate({ workspaceId, messageId: latestMessageId, duration: "ten_minutes" })}>
              Keep for 10 minutes
            </button>
            <button onClick={() => pinMutation.mutate({ workspaceId, messageId: latestMessageId, duration: "twenty_four_hours" })}>
              Keep for 24 hours
            </button>
            <button onClick={() => pinMutation.mutate({ workspaceId, messageId: latestMessageId, duration: "two_days" })}>
              Keep for 2 days
            </button>
          </div>
        ) : null}

        <div className="supervision-notice">
          <ShieldCheck size={15} />
          <span>Workspace activity is visible to authorized administrators. Private chats, private folders, and calls remain private.</span>
        </div>

        {workspacePinsQuery.data?.length ? (
          <div className="active-pins-bar">
            {workspacePinsQuery.data.map(({ pin, message, creator }) => (
              <div className="active-pin-chip" key={pin.id}>
                <Pin size={14} style={{ color: "var(--amber)" }} />
                <span><b>Decision Pin:</b> {message.body.slice(0, 60)}…</span>
                <small>By {creator.displayName} · expires {new Date(pin.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "Discussion" && (
          <>
            <div className="chat-feed workspace-feed">
              {workspaceMessagesQuery.isLoading ? <p className="chat-state">Loading workspace discussion…</p> : null}
              {workspaceMessagesQuery.data?.map(({ message, author }) => (
                <article className="message" key={message.id}>
                  <Avatar initials={getInitials(author.displayName)} tone="sage" />
                  <div className="message-content">
                    <div className="message-meta">
                      <b>{author.displayName}</b>
                      <time>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                      <span className="tag-pill tag-green" style={{ fontSize: "8px", marginLeft: "auto" }}>retained</span>
                    </div>
                    {message.codeLanguage ? (
                      <div className="code-card">
                        <header>
                          <span><FileCode2 size={15} /> {message.codeLanguage}</span>
                          <button onClick={() => navigator.clipboard.writeText(message.body)}>Copy</button>
                        </header>
                        <pre>{message.body}</pre>
                      </div>
                    ) : (
                      <p>{message.body}</p>
                    )}
                  </div>
                </article>
              ))}
              {workspaceMessagesQuery.data && !workspaceMessagesQuery.data.length && !workspaceMessagesQuery.isLoading ? (
                <p className="chat-state">No workspace discussion yet. Messages here are retained with your project.</p>
              ) : null}
            </div>

            {codeMode ? (
              <div style={{ padding: "0 18px 8px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="eyebrow">Code Mode:</span>
                <select value={codeLang} onChange={e => setCodeLang(e.target.value)} style={{ padding: "4px 8px", borderRadius: "5px", border: "1px solid var(--line)", background: "var(--paper)" }}>
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="sql">SQL</option>
                  <option value="markdown">Markdown</option>
                </select>
                <button className="secondary-action" style={{ minHeight: "26px", fontSize: "10px" }} onClick={() => setCodeMode(false)}>Exit code mode</button>
              </div>
            ) : null}

            <form className="message-composer" onSubmit={submit}>
              <input ref={fileInputRef} className="sr-only" type="file" onChange={uploadProjectFile} />
              <button type="button" onClick={() => fileInputRef.current?.click()} aria-label="Attach project file" title="Attach file (up to 10 MB)">
                <Paperclip size={18} />
              </button>
              <input
                value={draft}
                onChange={event => setDraft(event.target.value)}
                placeholder={codeMode ? "Paste or write code snippet…" : "Message #Work (retained)"}
                aria-label="Message Work"
              />
              <button type="button" onClick={() => setCodeMode(v => !v)} title="Toggle code snippet" aria-label="Add code snippet">
                <FileCode2 size={16} />
              </button>
              <button type="submit" className="send-button" aria-label="Send work message" disabled={sendWorkspaceMessage.isPending}>
                <Send size={17} />
              </button>
            </form>
            {fileError ? <p className="composer-error" role="alert">{fileError}</p> : null}
            {uploadFileMutation.error ? <p className="composer-error" role="alert">{uploadFileMutation.error.message}</p> : null}
            {sendWorkspaceMessage.error ? <p className="composer-error" role="alert">{sendWorkspaceMessage.error.message}</p> : null}
          </>
        )}

        {tab === "Members" && (
          <div className="page-scroll" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <p className="eyebrow">Workspace participants ({workspaceMembersQuery.data?.length ?? 0})</p>
              <button className="primary-action" style={{ minHeight: "32px", fontSize: "11px" }} onClick={() => setShowInviteModal(true)}>
                <Plus size={15} /> Invite Member
              </button>
            </div>
            <div className="members-list-grid" style={{ padding: 0 }}>
              {workspaceMembersQuery.data?.map(({ member, canManageMembers }) => (
                <div className="member-row-card" key={member.id}>
                  <Avatar initials={getInitials(member.displayName)} tone="sage" />
                  <div>
                    <b>{member.displayName} (@{member.username})</b>
                    <small><MapPin size={10} /> {member.location === "college" ? "College" : member.location === "home" ? "Home" : "Unknown"}</small>
                  </div>
                  {canManageMembers ? <span className="tag-pill tag-green">Manager</span> : <span className="tag-pill tag-gray">Member</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "Files" && (
          <div className="page-scroll" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <p className="eyebrow">Retained project materials ({workspaceFilesQuery.data?.length ?? 0})</p>
              <button className="primary-action" style={{ minHeight: "32px", fontSize: "11px" }} onClick={() => fileInputRef.current?.click()}>
                <Paperclip size={15} /> Upload File (Max 10 MB)
              </button>
            </div>
            <div className="files-grid" style={{ padding: 0 }}>
              {workspaceFilesQuery.data?.map(file => (
                <div className="file-row-card" key={file.id}>
                  <FileCode2 size={20} style={{ color: "var(--forest)" }} />
                  <div>
                    <b>{file.filename}</b>
                    <small>{Math.round(file.sizeBytes / 1024)} KB · {file.kind} · {new Date(file.createdAt).toLocaleDateString()}</small>
                  </div>
                  <div className="card-actions">
                    <a className="icon-action-btn" href={file.storageUrl} target="_blank" rel="noreferrer" title="Download file">
                      ↓
                    </a>
                    {workspaceId ? (
                      <button
                        className="icon-action-btn danger-action-btn"
                        title="Delete file"
                        onClick={() => deleteFileMutation.mutate({ workspaceId, fileId: file.id })}
                      >
                        <Trash2 size={14} />
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
              {!workspaceFilesQuery.data?.length ? (
                <p className="chat-state">No shared files yet. Upload project documents, code, or Markdown files.</p>
              ) : null}
            </div>
          </div>
        )}

        {tab === "Tasks" && (
          <div className="page-scroll" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <p className="eyebrow">Retained Workspace Tasks ({workspaceTasksQuery.data?.length ?? 0})</p>
              <button className="primary-action" style={{ minHeight: "32px", fontSize: "11px" }} onClick={() => setShowTaskModal(true)}>
                <Plus size={15} /> Add Task
              </button>
            </div>
            <div className="task-list-grid" style={{ padding: 0 }}>
              {workspaceTasksQuery.data?.map(({ task, assignee }) => (
                <div className="task-row-card" key={task.id}>
                  <Check size={18} style={{ color: task.status === "done" ? "var(--forest)" : "var(--amber)" }} />
                  <div>
                    <b>{task.title}</b>
                    <small>{task.details || "No extra details"} {assignee ? `· Assigned to ${assignee.displayName}` : ""}</small>
                  </div>
                  {workspaceId ? (
                    <select
                      value={task.status}
                      onChange={e => taskUpdateStatusMutation.mutate({ workspaceId, taskId: task.id, status: e.target.value as "todo" | "in_progress" | "review" | "done" })}
                      style={{ padding: "4px 8px", borderRadius: "5px", border: "1px solid var(--line)", background: "var(--paper)", fontSize: "11px" }}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="done">Done</option>
                    </select>
                  ) : null}
                </div>
              ))}
              {!workspaceTasksQuery.data?.length ? (
                <p className="chat-state">No tasks created yet. Track work with retained project tasks.</p>
              ) : null}
            </div>
          </div>
        )}

        {tab === "Quick Links" && (
          <div className="page-scroll" style={{ padding: "18px" }}>
            <p className="eyebrow" style={{ marginBottom: "14px" }}>Pinned Decisions &amp; Resources</p>
            <div className="task-list-grid" style={{ padding: 0 }}>
              <div className="task-row-card">
                <Github size={20} style={{ color: "var(--forest)" }} />
                <div>
                  <b>Project Repository</b>
                  <small>Connected GitHub repository context</small>
                </div>
                <span className="tag-pill tag-green">Active</span>
              </div>
              {workspacePinsQuery.data?.map(({ pin, message, creator }) => (
                <div className="task-row-card" key={pin.id}>
                  <Pin size={18} style={{ color: "var(--amber)" }} />
                  <div>
                    <b>Decision: {message.body.slice(0, 80)}</b>
                    <small>Pinned by {creator.displayName} · expires {new Date(pin.expiresAt).toLocaleTimeString()}</small>
                  </div>
                  <span className="tag-pill tag-amber">{pin.duration.replace(/_/g, " ")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <aside className="context-panel workspace-context">
        <div className="context-tabs">
          <button className="active">Workspace Context</button>
        </div>
        <section className="project-about">
          <span className="project-tile forest">W</span>
          <div>
            <h2>Project Workspace</h2>
            <p>Retained history for tasks, files, code, and decisions.</p>
            <small><i /> Active Workspace</small>
          </div>
        </section>
        <div className="context-section">
          <div className="section-line">
            <h3>Quick Stats</h3>
          </div>
          <div style={{ display: "grid", gap: "6px", fontSize: "11px", color: "var(--ink-soft)" }}>
            <p>👥 {workspaceMembersQuery.data?.length ?? 0} workspace members</p>
            <p>📁 {workspaceFilesQuery.data?.length ?? 0} shared files (10 MB cap)</p>
            <p>✓ {workspaceTasksQuery.data?.length ?? 0} retained tasks</p>
            <p>📌 {workspacePinsQuery.data?.length ?? 0} active decision pins</p>
          </div>
        </div>
      </aside>

      {showInviteModal && workspaceId ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="dialog-header">
              <h2>Invite Member to Workspace</h2>
              <button className="dialog-close" onClick={() => setShowInviteModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={event => { event.preventDefault(); if (inviteMemberId) inviteMemberMutation.mutate({ workspaceId, memberId: inviteMemberId }); }}>
              <div className="dialog-body">
                <label>
                  Select Community Member
                  <select value={inviteMemberId ?? ""} onChange={e => setInviteMemberId(Number(e.target.value))} required>
                    <option value="">Select a community member…</option>
                    {communityMembersQuery.data
                      ?.filter(m => !workspaceMembersQuery.data?.some(wm => wm.member.id === m.id))
                      .map(member => (
                        <option key={member.id} value={member.id}>{member.displayName} (@{member.username})</option>
                      ))}
                  </select>
                </label>
              </div>
              <div className="dialog-actions">
                <button type="button" className="secondary-action" onClick={() => setShowInviteModal(false)}>Cancel</button>
                <button type="submit" className="primary-action" disabled={inviteMemberMutation.isPending || !inviteMemberId}>
                  {inviteMemberMutation.isPending ? "Inviting…" : "Invite Member"}
                </button>
              </div>
              {inviteMemberMutation.error ? <p className="composer-error" role="alert">{inviteMemberMutation.error.message}</p> : null}
            </form>
          </div>
        </div>
      ) : null}

      {showTaskModal && workspaceId ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="dialog-header">
              <h2>Create Workspace Task</h2>
              <button className="dialog-close" onClick={() => setShowTaskModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={event => { event.preventDefault(); if (taskTitle.trim()) taskCreateMutation.mutate({ workspaceId, title: taskTitle.trim(), details: taskDetails.trim() || null, assigneeMemberId: taskAssigneeId, dueAt: null }); }}>
              <div className="dialog-body">
                <label>
                  Task Title
                  <input required value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="e.g. Implement authentication module" />
                </label>
                <label>
                  Details
                  <textarea rows={3} value={taskDetails} onChange={e => setTaskDetails(e.target.value)} placeholder="Additional context or acceptance criteria" />
                </label>
                <label>
                  Assignee (Workspace Member)
                  <select value={taskAssigneeId ?? ""} onChange={e => setTaskAssigneeId(e.target.value ? Number(e.target.value) : null)}>
                    <option value="">Unassigned</option>
                    {workspaceMembersQuery.data?.map(({ member }) => (
                      <option key={member.id} value={member.id}>{member.displayName} (@{member.username})</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="dialog-actions">
                <button type="button" className="secondary-action" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="primary-action" disabled={taskCreateMutation.isPending || !taskTitle.trim()}>
                  {taskCreateMutation.isPending ? "Creating…" : "Create Task"}
                </button>
              </div>
              {taskCreateMutation.error ? <p className="composer-error" role="alert">{taskCreateMutation.error.message}</p> : null}
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ProfileView({ campusState, onCheckLocation }: { campusState: CampusState; onCheckLocation: () => void }) {
  const currentQuery = trpc.account.current.useQuery(undefined, { retry: false });
  const pandaNotesQuery = trpc.collaboration.panda.listMine.useQuery(undefined, { retry: false });
  const utils = trpc.useUtils();
  const member = currentQuery.data;

  const [displayName, setDisplayName] = useState(member?.displayName ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [githubUrl, setGithubUrl] = useState(member?.githubUrl ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(member?.linkedinUrl ?? "");
  const [saved, setSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  const updateProfileMutation = trpc.account.updateOwnProfile.useMutation({
    onSuccess: async () => {
      await currentQuery.refetch();
      await utils.account.current.invalidate();
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    },
  });

  const changePasswordMutation = trpc.account.changeOwnPassword.useMutation({
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setPasswordNotice("Your password has been changed successfully.");
      window.setTimeout(() => setPasswordNotice(""), 3500);
    },
  });

  const logoutMutation = trpc.account.logout.useMutation({
    onSuccess: async () => {
      await utils.account.session.invalidate();
      await utils.account.current.invalidate();
      window.location.reload();
    },
  });

  useEffect(() => {
    if (!member) return;
    setDisplayName(member.displayName);
    setEmail(member.email ?? "");
    setGithubUrl(member.githubUrl ?? "");
    setLinkedinUrl(member.linkedinUrl ?? "");
  }, [member?.id, member?.displayName, member?.githubUrl, member?.linkedinUrl, member?.email]);

  const locationDetails: Record<CampusState, [string, string]> = {
    idle: ["Campus status waiting", "Allow location only when you are ready; exact coordinates are never stored."],
    checking: ["Checking CMRIT campus", "Aadhavaan compares your device position with the campus boundary and stores only a broad status."],
    college: ["College · CMRIT Bengaluru", "You are within the campus boundary. Exact coordinates are never stored."],
    outside: ["Outside CMRIT campus", "Your status is shown as Unknown to other members; no exact location is stored."],
    denied: ["Location permission denied", "Your status remains Unknown. You can allow location later in browser settings."],
    unavailable: ["Location unavailable", "Your device could not provide a campus status. Exact location is never required."],
    timeout: ["Location check timed out", "Your status remains Unknown. Try again from your browser location settings."],
  };
  const [locationLabel, locationNote] = locationDetails[campusState];

  return (
    <section className="profile-view page-scroll">
      <header className="section-header">
        <div>
          <p className="eyebrow">Your identity and private device files</p>
          <h1>Profile &amp; personal storage</h1>
          <p>Keep public collaboration details clear while personal storage stays on your own device.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="primary-action" disabled={updateProfileMutation.isPending} onClick={() => updateProfileMutation.mutate({ displayName, email: email.trim() || null, githubUrl: githubUrl.trim() || null, linkedinUrl: linkedinUrl.trim() || null })}>
            {saved ? <><Check size={16} /> Saved</> : updateProfileMutation.isPending ? "Saving…" : "Save profile"}
          </button>
          <button className="secondary-action" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
            Sign Out
          </button>
        </div>
      </header>

      <div className="profile-grid">
        <section className="profile-card">
          <div className="profile-card-head">
            <Avatar initials={getInitials(displayName || member?.displayName || "")} tone="sage" />
            <div>
              <h2>Public profile</h2>
              <p>Visible to community and workspace members.</p>
            </div>
          </div>
          <div className="form-grid">
            <label>
              Display name
              <input value={displayName} onChange={event => setDisplayName(event.target.value)} />
            </label>
            <label>
              Permanent username
              <span className="locked-input">
                <input value={member?.username ?? ""} readOnly />
                <LockKeyhole size={15} />
              </span>
              <small>This login identity is managed by your team and cannot be changed.</small>
            </label>
            <label>
              Gmail / email
              <span className="input-with-icon">
                <Link2 size={15} />
                <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" />
              </span>
            </label>
            <label>
              GitHub profile
              <span className="input-with-icon">
                <Github size={15} />
                <input value={githubUrl} onChange={event => setGithubUrl(event.target.value)} placeholder="https://github.com/username" />
              </span>
            </label>
            <label>
              LinkedIn profile
              <span className="input-with-icon">
                <Link2 size={15} />
                <input value={linkedinUrl} onChange={event => setLinkedinUrl(event.target.value)} placeholder="https://linkedin.com/in/username" />
              </span>
            </label>
            <label>
              Automatic location status
              <span className="location-status">
                <MapPin size={15} />
                <b>{locationLabel}</b>
                <button type="button" className="secondary-action" style={{ minHeight: "24px", padding: "0 6px", fontSize: "10px", marginLeft: "auto" }} onClick={onCheckLocation}>
                  Refresh
                </button>
              </span>
              <small>{locationNote}</small>
            </label>
          </div>
          {updateProfileMutation.error ? <p className="composer-error" role="alert">{updateProfileMutation.error.message}</p> : null}
        </section>

        <aside className="privacy-card">
          <ShieldCheck size={24} />
          <h2>Personal means private.</h2>
          <p>Your personal folders and Panda clips stay in your device-private space. They are not shown to workspace members or authorized administrators.</p>
          <div><LockKeyhole size={15} /> Private folder uses a separate password.</div>
          <div><FolderOpen size={15} /> Local storage is not shared workspace storage.</div>
          <div><MapPin size={15} /> Only broad Home / College status is visible.</div>
        </aside>

        <section className="storage-card">
          <div className="storage-card-head">
            <div>
              <p className="eyebrow">Local device storage</p>
              <h2>Personal folders</h2>
            </div>
            <button><FolderOpen size={16} /> Open folder guide</button>
          </div>
          <p className="storage-note">These folder guides describe storage on your personal device. They are deliberately separate from shared project files.</p>
          <div className="folder-table">
            <div className="folder-row"><FolderOpen size={18} /><span><b>Resume</b><small>Important personal documents</small></span><MoreHorizontal size={18} /></div>
            <div className="folder-row"><FileCode2 size={18} /><span><b>Markdown workspace</b><small>Personal notes and MD files</small></span><MoreHorizontal size={18} /></div>
            <div className="folder-row folder-private"><LockKeyhole size={18} /><span><b>Private folder</b><small>Protected by your separate password</small></span><MoreHorizontal size={18} /></div>
          </div>
        </section>

        <section className="panda-card">
          <div className="panda-top">
            <span className="panda-mark">▂▅▇▂</span>
            <div>
              <p className="eyebrow">Private Panda folder</p>
              <h2>20-second English notes</h2>
            </div>
          </div>
          <p>Workspace-call notes you choose to keep are stored here. Panda accepts short English clips only.</p>
          {pandaNotesQuery.data?.length ? (
            pandaNotesQuery.data.map(note => (
              <div className="panda-clip" key={note.id} style={{ marginBottom: "8px" }}>
                <a href={note.storageUrl} target="_blank" rel="noreferrer" className="icon-action-btn" aria-label="Play Panda note">
                  ▶
                </a>
                <span>
                  <b>{note.transcript?.slice(0, 45) || "Panda workspace note"}</b>
                  <small>English · 0:20 · {new Date(note.createdAt).toLocaleDateString()}</small>
                </span>
                <div className="mini-wave">▂▅▇▃▂▆</div>
              </div>
            ))
          ) : (
            <p className="chat-state">No saved Panda notes yet. Notes recorded in workspace calls remain visible only to you.</p>
          )}
        </section>

        <section className="profile-card" style={{ gridColumn: "1 / -1" }}>
          <div className="profile-card-head">
            <LockKeyhole size={20} style={{ color: "var(--forest)" }} />
            <div>
              <h2>Change Password</h2>
              <p>Keep your account secure with a strong password (10+ characters).</p>
            </div>
          </div>
          <form
            onSubmit={e => {
              e.preventDefault();
              if (currentPassword && newPassword) {
                changePasswordMutation.mutate({ currentPassword, newPassword });
              }
            }}
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "12px", alignItems: "end", marginTop: "14px" }}
          >
            <label>
              Current Password
              <input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
            </label>
            <label>
              New Password (10+ chars)
              <input type="password" required minLength={10} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </label>
            <button type="submit" className="primary-action" disabled={changePasswordMutation.isPending || newPassword.length < 10}>
              {changePasswordMutation.isPending ? "Updating…" : "Update Password"}
            </button>
          </form>
          {passwordNotice ? <p className="team-notice" role="status"><Check size={16} /> {passwordNotice}</p> : null}
          {changePasswordMutation.error ? <p className="composer-error" role="alert">{changePasswordMutation.error.message}</p> : null}
        </section>
      </div>
    </section>
  );
}

function SettingsView({ onTeamAccess, canManageTeam, campusState }: { onTeamAccess: () => void; canManageTeam: boolean; campusState: CampusState }) {
  const { theme, toggleTheme } = useTheme();
  const [focusMode, setFocusMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const soundRows = [
    ["Normal chat", "Soft chime", "◌"],
    ["@mention", "Frog sound", "🐸"],
    ["Task assignment", "Short work signal", "✓"],
    ["Call invitation", "Distinct ring", "⌁"],
    ["Announcement", "Clear bell", "✦"],
  ];
  return (
    <section className="settings-view page-scroll">
      <header className="section-header">
        <div>
          <p className="eyebrow">Make it yours, without losing focus</p>
          <h1>Notifications &amp; settings</h1>
          <p>Different signals for different moments. Keep the team in sync without making the work noisy.</p>
        </div>
      </header>
      <div className="settings-grid">
        <section className="settings-card sound-settings">
          <h2><Bell size={18} /> Notification signals</h2>
          <p>Preview or adjust the meaning of each signal.</p>
          <div className="sound-list">
            {soundRows.map(([name, description, icon]) => (
              <div className="sound-row" key={name}>
                <span className="sound-row-icon">{icon}</span>
                <div>
                  <b>{name}</b>
                  <small>{description}</small>
                </div>
                <span className="sound-wave-mini">▂▅▇▃▂▆▁</span>
              </div>
            ))}
          </div>
        </section>
        <aside className="settings-side">
          <section className="settings-card">
            <h2><Sparkles size={18} /> Appearance</h2>
            <p>System-ready Field Notes light and dark themes.</p>
            <div className="theme-choice">
              <button className={theme === "light" ? "selected" : ""} onClick={() => theme === "dark" && toggleTheme?.()}>☼ Light</button>
              <button className={theme === "dark" ? "selected" : ""} onClick={() => theme === "light" && toggleTheme?.()}>☾ Dark</button>
            </div>
          </section>
          <section className="settings-card">
            <h2><MapPin size={18} /> Campus-only status</h2>
            <p>{campusState === "college" ? "College at CMRIT Bengaluru" : campusState === "checking" ? "Checking CMRIT campus boundary" : "Unknown until browser location is available"}</p>
            <small>Only a broad College or Unknown label is shared. Exact coordinates are never retained.</small>
          </section>
          <section className="settings-card">
            <h2><Volume2 size={18} /> Focus mode</h2>
            <p>Pause ordinary notifications while you work.</p>
            <button className={`toggle-row ${focusMode ? "on" : ""}`} onClick={() => setFocusMode(value => !value)}>
              <span><b>Enable Focus mode</b><small>Mentions and calls still reach you.</small></span>
              <i />
            </button>
          </section>
          {canManageTeam ? (
            <section className="settings-card">
              <h2><ShieldCheck size={18} /> Team access</h2>
              <p>Visible only to accounts with leader permission.</p>
              <button className="settings-link" onClick={onTeamAccess}>Open Team Access <span>→</span></button>
            </section>
          ) : null}
          <section className="settings-card">
            <h2><Sparkles size={18} /> Motion</h2>
            <p>Animation stays subtle and never blocks work.</p>
            <button className={`toggle-row ${reducedMotion ? "on" : ""}`} onClick={() => setReducedMotion(value => !value)}>
              <span><b>Reduce motion</b><small>Minimize non-essential UI motion.</small></span>
              <i />
            </button>
          </section>
        </aside>
      </div>
    </section>
  );
}

function TeamAccessView() {
  const [showCreate, setShowCreate] = useState(false);
  const [resetModalMember, setResetModalMember] = useState<{ id: number; displayName: string; username: string } | null>(null);
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const utils = trpc.useUtils();
  const memberQuery = trpc.account.list.useQuery(undefined, { retry: false });

  const createMutation = trpc.account.create.useMutation({
    onSuccess: async member => {
      setShowCreate(false);
      setNewDisplayName("");
      setNewUsername("");
      setNewPassword("");
      setNotice(`Account created for ${member.displayName}. Share the permanent username (${member.username}) and initial password privately.`);
      await utils.account.list.invalidate();
    },
  });

  const statusMutation = trpc.account.setStatus.useMutation({
    onSuccess: async () => {
      await utils.account.list.invalidate();
    },
  });

  const resetPasswordMutation = trpc.account.resetPassword.useMutation({
    onSuccess: () => {
      setResetModalMember(null);
      setResetNewPassword("");
      setNotice("Password has been reset. Share the new credentials securely.");
    },
  });

  return (
    <section className="team-access-view page-scroll">
      <header className="section-header">
        <div>
          <p className="eyebrow">Restricted management space</p>
          <h1>Team access</h1>
          <p>Provision private accounts and manage team access. This view does not change public role presentation.</p>
        </div>
        <button className="primary-action" onClick={() => setShowCreate(value => !value)}>
          <Plus size={17} /> Create account
        </button>
      </header>

      {showCreate ? (
        <form
          className="create-account-card"
          onSubmit={event => {
            event.preventDefault();
            createMutation.mutate({ displayName: newDisplayName, username: newUsername, password: newPassword });
          }}
        >
          <label>
            Display name
            <input required value={newDisplayName} onChange={event => setNewDisplayName(event.target.value)} placeholder="Member display name" />
          </label>
          <label>
            Permanent username
            <input required value={newUsername} onChange={event => setNewUsername(event.target.value)} placeholder="e.g. member.name" />
          </label>
          <label>
            Initial password
            <input required value={newPassword} onChange={event => setNewPassword(event.target.value)} type="password" minLength={10} placeholder="Set initial password (10+ chars)" />
          </label>
          <button className="primary-action" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating account…" : "Create account"}
          </button>
          {createMutation.error ? <p className="composer-error" role="alert">{createMutation.error.message}</p> : null}
        </form>
      ) : null}

      {notice ? <p className="team-notice" role="status"><Check size={16} /> {notice}</p> : null}

      <section className="access-table-card">
        <div className="table-toolbar">
          <div>
            <h2>Members <span>{memberQuery.data?.length ?? 0}</span></h2>
            <p>Account state and broad location status are managed here.</p>
          </div>
        </div>

        <div className="access-table">
          <div className="access-row access-heading">
            <span>Member</span>
            <span>Permanent username</span>
            <span>Role</span>
            <span>Account state</span>
            <span>Location</span>
            <span>Actions</span>
          </div>
          {memberQuery.data?.map(member => (
            <div className="access-row" key={member.id}>
              <span className="access-member">
                <Avatar initials={getInitials(member.displayName)} tone="sage" small />
                <b>{member.displayName}</b>
              </span>
              <code>{member.username}</code>
              <span>{member.role}</span>
              <span className={member.status === "active" ? "access-state active" : "access-state disabled"}>
                {member.status === "active" ? "Active" : "Disabled"}
              </span>
              <span>
                <MapPin size={13} /> {member.location === "college" ? "College" : member.location === "home" ? "Home" : "Unknown"}
              </span>
              <div style={{ display: "flex", gap: "4px" }}>
                <button
                  onClick={() => statusMutation.mutate({ memberId: member.id, status: member.status === "active" ? "disabled" : "active" })}
                  title={member.status === "active" ? "Deactivate account" : "Activate account"}
                >
                  <MoreHorizontal size={17} />
                </button>
                <button
                  onClick={() => setResetModalMember({ id: member.id, displayName: member.displayName, username: member.username })}
                  title="Reset password"
                >
                  <LockKeyhole size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="leader-boundary-card">
        <ShieldCheck size={22} />
        <div>
          <h2>Authorized workspace oversight</h2>
          <p>Workspace activity can be supervised when appropriate. Private chats, private Panda folders, personal device files, and workspace calls remain strictly outside team oversight.</p>
        </div>
      </section>

      {resetModalMember ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="dialog-header">
              <h2>Reset Password for {resetModalMember.displayName}</h2>
              <button className="dialog-close" onClick={() => setResetModalMember(null)}><X size={16} /></button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (resetNewPassword.length >= 10) {
                  resetPasswordMutation.mutate({ memberId: resetModalMember.id, password: resetNewPassword });
                }
              }}
            >
              <div className="dialog-body">
                <p style={{ fontSize: "12px", color: "var(--ink-soft)" }}>
                  Permanent username: <code>{resetModalMember.username}</code>
                </p>
                <label>
                  New Temporary Password (10+ characters)
                  <input
                    type="password"
                    required
                    minLength={10}
                    value={resetNewPassword}
                    onChange={e => setResetNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                </label>
              </div>
              <div className="dialog-actions">
                <button type="button" className="secondary-action" onClick={() => setResetModalMember(null)}>Cancel</button>
                <button type="submit" className="primary-action" disabled={resetPasswordMutation.isPending || resetNewPassword.length < 10}>
                  {resetPasswordMutation.isPending ? "Resetting…" : "Reset Password"}
                </button>
              </div>
              {resetPasswordMutation.error ? <p className="composer-error" role="alert">{resetPasswordMutation.error.message}</p> : null}
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function WorkspaceCall({ workspaceId, onClose }: { workspaceId: number | null; onClose: () => void }) {
  const [slotOpen, setSlotOpen] = useState(false);
  const [crocActive, setCrocActive] = useState(false);
  const [pandaSaved, setPandaSaved] = useState(false);
  const [pandaSecondsLeft, setPandaSecondsLeft] = useState(20);
  const [pandaState, setPandaState] = useState<"idle" | "recording" | "saving">("idle");
  const [pandaError, setPandaError] = useState("");
  const [callChat, setCallChat] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  const pandaMutation = trpc.collaboration.panda.uploadAndTranscribe.useMutation({
    onSuccess: () => {
      setPandaState("idle");
      setPandaSaved(true);
    },
    onError: error => {
      setPandaState("idle");
      setPandaError(error.message);
    },
  });

  const startPanda = async () => {
    if (!workspaceId) {
      setPandaError("Open a saved workspace before recording a Panda note.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setPandaError("This browser cannot record a Panda note.");
      return;
    }
    try {
      setPandaError("");
      setPandaSaved(false);
      setPandaState("recording");
      setPandaSecondsLeft(20);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, MediaRecorder.isTypeSupported("audio/webm") ? { mimeType: "audio/webm" } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        const reader = new FileReader();
        reader.onload = () => {
          pandaMutation.mutate({
            workspaceId,
            filename: `panda-${Date.now()}.webm`,
            mimeType: "audio/webm",
            durationSeconds: 20,
            audioBase64: String(reader.result).split(",")[1] ?? "",
          });
        };
        reader.onerror = () => {
          setPandaState("idle");
          setPandaError("The Panda recording could not be prepared.");
        };
        reader.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
      };

      recorder.start();
      recorderRef.current = recorder;

      let remaining = 20;
      timerRef.current = window.setInterval(() => {
        remaining -= 1;
        setPandaSecondsLeft(remaining);
        if (remaining <= 0) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          if (recorder.state !== "inactive") {
            setPandaState("saving");
            recorder.stop();
          }
        }
      }, 1000);
    } catch {
      setPandaState("idle");
      setPandaError("Microphone permission is required for a Panda note. No audio was saved.");
    }
  };

  const sendCallChat = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (callChat.trim()) {
      setMessages(current => [...current, callChat.trim()]);
      setCallChat("");
    }
  };

  return (
    <div className="call-overlay" role="dialog" aria-modal="true" aria-label="Private workspace call">
      <section className="call-modal">
        <button className="call-close" onClick={onClose} aria-label="Close call"><X size={19} /></button>
        <div className="call-title">
          <span className="project-tile forest">W</span>
          <p className="eyebrow">Private workspace call</p>
          <h1>Workspace Room</h1>
          <p>Only project participants can join this call. Provider room access is strictly gated.</p>
        </div>
        <div className="call-people">
          <div className="call-person speaking">
            <Avatar initials="You" tone="forest" />
            <b>You</b>
            <small>Connected</small>
          </div>
        </div>
        <div className="call-wave">
          <span>▁▃▆▇▃▁▅▂▇▃▁</span>
          <time>00:20</time>
        </div>
        <div className="call-controls">
          <button title="Microphone"><Mic size={20} /></button>
          <button title="Audio volume"><Volume2 size={20} /></button>
          <button className="call-end" onClick={onClose} title="Leave call"><X size={21} /></button>
        </div>
        <div className="call-tools">
          <button className={crocActive ? "tool-card active" : "tool-card"} onClick={() => setCrocActive(value => !value)}>
            <span>●</span>
            <b>Croc</b>
            <small>{crocActive ? "Recording · 0:20" : "20 sec clip"}</small>
          </button>
          <button className={pandaSaved || pandaState !== "idle" ? "tool-card active" : "tool-card"} onClick={startPanda} disabled={pandaState !== "idle" || pandaMutation.isPending}>
            <span>▂▅▇</span>
            <b>Panda</b>
            <small>
              {pandaState === "recording"
                ? `Recording · ${pandaSecondsLeft}s`
                : pandaState === "saving"
                ? "Transcribing English note…"
                : pandaSaved
                ? "Saved to Panda folder"
                : "English note · 0:20"}
            </small>
          </button>
          <button className={slotOpen ? "tool-card active" : "tool-card"} onClick={() => setSlotOpen(value => !value)}>
            <span>▢</span>
            <b>Slot</b>
            <small>Open in-call chat</small>
          </button>
        </div>
        {pandaSaved ? <p className="panda-confirm"><Check size={15} /> A 20-second English Panda note is ready in your private Panda folder.</p> : null}
        {pandaError ? <p className="composer-error" role="alert">{pandaError}</p> : null}
        {slotOpen ? (
          <section className="slot-chat">
            <header>
              <b>Slot · in-call chat</b>
              <button onClick={() => setSlotOpen(false)}><X size={15} /></button>
            </header>
            <div>
              {messages.length ? messages.map((message, i) => <p key={i}><b>You:</b> {message}</p>) : <p className="slot-empty">Send a short note without leaving the call.</p>}
            </div>
            <form onSubmit={sendCallChat}>
              <input value={callChat} onChange={event => setCallChat(event.target.value)} placeholder="Write a call note" />
              <button type="submit"><Send size={15} /></button>
            </form>
          </section>
        ) : null}
      </section>
    </div>
  );
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const accountQuery = trpc.account.session.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const updateLocationMutation = trpc.account.updateOwnLocation.useMutation({
    onSuccess: async () => { await accountQuery.refetch(); },
  });

  const [section, setSection] = useState<Section>("community");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [workspaceDetail, setWorkspaceDetail] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<number | null>(null);
  const [callOpen, setCallOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [campusState, setCampusState] = useState<CampusState>("idle");
  const canManageTeam = accountQuery.data?.role === "leader";

  const searchInput = useMemo(() => ({
    workspaceId: selectedWorkspaceId ?? 1,
    query: query.trim(),
  }), [selectedWorkspaceId, query]);

  const searchResultsQuery = trpc.collaboration.search.useQuery(
    searchInput,
    { enabled: Boolean(selectedWorkspaceId && query.trim().length >= 2), retry: false }
  );

  const checkCampusLocation = () => {
    if (!navigator.geolocation) {
      setCampusState("unavailable");
      return;
    }
    setCampusState("checking");
    navigator.geolocation.getCurrentPosition(
      position => {
        const location = isWithinCmritCampus(position.coords.latitude, position.coords.longitude) ? "college" : "unknown";
        setCampusState(location === "college" ? "college" : "outside");
        if (accountQuery.data?.location !== location) updateLocationMutation.mutate({ location });
      },
      error => setCampusState(error.code === error.PERMISSION_DENIED ? "denied" : error.code === error.TIMEOUT ? "timeout" : "unavailable"),
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 15 * 60 * 1_000 },
    );
  };

  useEffect(() => {
    if (accountQuery.data?.id) {
      checkCampusLocation();
    }
  }, [accountQuery.data?.id]);

  const nav = useMemo(() => [
    { id: "community" as const, label: "Community", icon: Users },
    { id: "workspaces" as const, label: "Workspaces", icon: LayoutGrid },
    { id: "profile" as const, label: "Profile", icon: BookOpen },
    { id: "settings" as const, label: "Settings", icon: Settings },
    ...(canManageTeam ? [{ id: "team" as const, label: "Team access", icon: ShieldCheck }] : []),
  ], [canManageTeam]);

  if (!accountQuery.data) return <AccessGate onEnter={() => accountQuery.refetch()} />;

  const renderContent = () => {
    if (section === "community") return <CommunityView onWorkspace={() => setSection("workspaces")} />;
    if (section === "workspaces") {
      return workspaceDetail ? (
        <WorkspaceDetail
          workspaceId={selectedWorkspaceId}
          onBack={() => setWorkspaceDetail(false)}
          onStartCall={() => setCallOpen(true)}
        />
      ) : (
        <WorkspaceOverview
          onOpen={workspaceId => {
            setSelectedWorkspaceId(workspaceId);
            setWorkspaceDetail(true);
          }}
        />
      );
    }
    if (section === "profile") return <ProfileView campusState={campusState} onCheckLocation={checkCampusLocation} />;
    if (section === "team") return canManageTeam ? <TeamAccessView /> : <SettingsView onTeamAccess={() => setSection("team")} canManageTeam={false} campusState={campusState} />;
    return <SettingsView onTeamAccess={() => setSection("team")} canManageTeam={canManageTeam} campusState={campusState} />;
  };

  return (
    <main className="app-page">
      <aside className={`main-sidebar ${mobileMenu ? "mobile-open" : ""} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Brand />
        <button className="sidebar-collapse" onClick={() => setSidebarCollapsed(value => !value)} aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}>
          <PanelLeft size={17} />
        </button>
        <div className="workspace-rail-title">
          <span>Your workspaces</span>
          <button onClick={() => { setSection("workspaces"); setWorkspaceDetail(false); }} aria-label="Create workspace">
            <Plus size={17} />
          </button>
        </div>
        <nav className="primary-nav">
          {nav.map(item => (
            <button
              className={section === item.id ? "active" : ""}
              key={item.id}
              onClick={() => {
                setSection(item.id);
                if (item.id === "workspaces") setWorkspaceDetail(false);
                setMobileMenu(false);
              }}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-grow" />
        <button className="sidebar-profile" onClick={() => setSection("profile")}>
          <Avatar initials={getInitials(accountQuery.data.displayName)} tone="sage" />
          <span>
            <b>{accountQuery.data.displayName}</b>
            <small>{accountQuery.data.location === "college" ? "College" : accountQuery.data.location === "home" ? "Home" : "Unknown"}</small>
          </span>
          <ChevronDown size={16} />
        </button>
      </aside>

      <section className="app-main">
        <header className="top-bar">
          <button className="mobile-menu" onClick={() => setMobileMenu(value => !value)} aria-label="Toggle menu">
            <Menu size={20} />
          </button>
          <div className="crumb">
            <span className="project-symbol"><Leaf size={15} /></span>
            <b>Aadhavaan</b>
            <ChevronDown size={15} />
            <span className="crumb-divider" />
            <Hash size={16} />
            <span>
              {section === "community" ? "Community" : section === "workspaces" ? "Workspaces" : section === "profile" ? "Profile" : section === "team" ? "Team access" : "Settings"}
            </span>
          </div>
          <label className="search-box">
            <Search size={17} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search retained workspace content…" />
            <kbd>⌘ K</kbd>
          </label>
          <div className="top-actions">
            <button onClick={() => setSection("settings")} aria-label="Sound settings">
              <span className="sound-mark">▂▅▇▅▂</span>
            </button>
            <button className="theme-toggle" onClick={() => toggleTheme?.()} aria-label="Toggle light and dark mode">
              {theme === "dark" ? "☾" : "☼"}
            </button>
            <button className="top-avatar" onClick={() => setSection("profile")}>
              <Avatar initials={getInitials(accountQuery.data.displayName)} tone="sage" />
            </button>
          </div>
        </header>

        {query.trim().length >= 2 ? (
          <div className="search-results" role="status">
            <div className="search-results-head">
              <span><Search size={15} /> Retained Workspace Content</span>
              <button onClick={() => setQuery("")}>Clear</button>
            </div>
            {searchResultsQuery.data?.length ? (
              searchResultsQuery.data.map(result => (
                <button
                  className="search-result"
                  key={result.id}
                  onClick={() => {
                    setSection("workspaces");
                    setWorkspaceDetail(true);
                  }}
                >
                  <span><Pin size={15} /></span>
                  <div>
                    <b>{result.title}</b>
                    <small>{result.type} · {result.detail}</small>
                  </div>
                  <span>›</span>
                </button>
              ))
            ) : (
              <p className="search-empty">
                No retained workspace content matches “{query}”. Temporary community messages are not indexed or searchable after expiration.
              </p>
            )}
          </div>
        ) : null}

        <div className="content-frame">{renderContent()}</div>
      </section>

      {callOpen ? <WorkspaceCall workspaceId={selectedWorkspaceId} onClose={() => setCallOpen(false)} /> : null}
    </main>
  );
}
