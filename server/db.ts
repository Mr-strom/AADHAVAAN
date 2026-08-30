import { and, desc, eq, gt, isNull, like, lte, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  chatRooms,
  chatRoomMembers,
  InsertUser,
  members,
  messagePins,
  messages,
  pandaNotes,
  passwordResetRequests,
  tasks,
  type Member,
  users,
  workspaceMemberships,
  workspaceFiles,
  workspaces,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getMemberById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(members).where(eq(members.id, id)).limit(1);
  return result[0];
}

export async function getMemberByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(members).where(eq(members.username, username)).limit(1);
  return result[0];
}

export async function countMembers() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ id: members.id }).from(members);
  return result.length;
}

export async function listMembers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(members).orderBy(desc(members.createdAt));
}

export async function createMember(input: {
  username: string;
  passwordHash: string;
  displayName: string;
  email?: string | null;
  role: "member" | "leader";
  platformUserId?: number | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(members).values(input).$returningId();
  const member = await getMemberById(result[0]!.id);
  if (!member) throw new Error("Member creation did not return a record.");
  return member;
}

export async function updateMemberById(id: number, input: Partial<Pick<Member, "displayName" | "email" | "githubUrl" | "linkedinUrl" | "location" | "status">>) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(members).set(input).where(eq(members.id, id));
  return getMemberById(id);
}

export async function updateMemberPassword(id: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  await db.update(members).set({ passwordHash }).where(eq(members.id, id));
}

export async function createPasswordResetRequest(memberId: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(passwordResetRequests).values({ memberId });
}

export async function getWorkspaceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1);
  return result[0];
}

export async function isWorkspaceMember(workspaceId: number, memberId: number, needsManagePermission = false) {
  const db = await getDb();
  if (!db) return false;
  const conditions = [eq(workspaceMemberships.workspaceId, workspaceId), eq(workspaceMemberships.memberId, memberId)];
  if (needsManagePermission) conditions.push(eq(workspaceMemberships.canManageMembers, true));
  const result = await db.select({ id: workspaceMemberships.id }).from(workspaceMemberships).where(and(...conditions)).limit(1);
  return result.length > 0;
}

export async function listWorkspacesForMember(memberId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({ workspace: workspaces, membership: workspaceMemberships }).from(workspaceMemberships).innerJoin(workspaces, eq(workspaceMemberships.workspaceId, workspaces.id)).where(eq(workspaceMemberships.memberId, memberId)).orderBy(desc(workspaces.updatedAt));
}

export async function listWorkspacesForLeader() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workspaces).orderBy(desc(workspaces.updatedAt));
}

export async function createWorkspace(input: { name: string; description: string | null; ownerMemberId: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(workspaces).values({ ...input, status: "planning" }).$returningId();
  const workspaceId = result[0]!.id;
  await db.insert(workspaceMemberships).values({ workspaceId, memberId: input.ownerMemberId, canManageMembers: true });
  await db.insert(chatRooms).values({ type: "workspace", name: "Work", workspaceId, createdByMemberId: input.ownerMemberId });
  return getWorkspaceById(workspaceId);
}

export async function addWorkspaceMember(workspaceId: number, memberId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const exists = await isWorkspaceMember(workspaceId, memberId);
  if (!exists) await db.insert(workspaceMemberships).values({ workspaceId, memberId });
}

export async function listWorkspaceMessages(workspaceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({ message: messages, author: members }).from(messages).innerJoin(members, eq(messages.authorMemberId, members.id)).where(eq(messages.workspaceId, workspaceId)).orderBy(messages.createdAt);
}

export async function createWorkspaceMessage(input: { workspaceId: number; authorMemberId: number; body: string; parentMessageId?: number | null; codeLanguage?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(messages).values({ scope: "workspace", workspaceId: input.workspaceId, authorMemberId: input.authorMemberId, body: input.body, parentMessageId: input.parentMessageId ?? null, codeLanguage: input.codeLanguage ?? null }).$returningId();
  return result[0];
}

export async function listWorkspaceMembers(workspaceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      member: members,
      membership: workspaceMemberships,
    })
    .from(workspaceMemberships)
    .innerJoin(members, eq(workspaceMemberships.memberId, members.id))
    .where(eq(workspaceMemberships.workspaceId, workspaceId))
    .orderBy(desc(workspaceMemberships.joinedAt));
}

export async function listTasksForWorkspace(workspaceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      task: tasks,
      assignee: members,
    })
    .from(tasks)
    .leftJoin(members, eq(tasks.assigneeMemberId, members.id))
    .where(eq(tasks.workspaceId, workspaceId))
    .orderBy(desc(tasks.updatedAt));
}

export async function createTask(input: { workspaceId: number; title: string; details: string | null; assigneeMemberId: number | null; dueAt: Date | null; createdByMemberId: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(tasks).values(input).$returningId();
  return result[0];
}

export async function updateTaskStatus(taskId: number, status: "todo" | "in_progress" | "review" | "done") {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(tasks).set({ status }).where(eq(tasks.id, taskId));
  const result = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  return result[0];
}

export async function pinWorkspaceMessage(input: { workspaceId: number; messageId: number; duration: "ten_minutes" | "twenty_four_hours" | "two_days"; expiresAt: Date; createdByMemberId: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(messagePins).values(input).$returningId();
  return result[0];
}

export async function listActivePinsForWorkspace(workspaceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      pin: messagePins,
      message: messages,
      creator: members,
    })
    .from(messagePins)
    .innerJoin(messages, eq(messagePins.messageId, messages.id))
    .innerJoin(members, eq(messagePins.createdByMemberId, members.id))
    .where(and(eq(messagePins.workspaceId, workspaceId), gt(messagePins.expiresAt, new Date())))
    .orderBy(desc(messagePins.createdAt));
}

export async function searchRetainedWorkspaceContent(workspaceId: number, query: string) {
  const db = await getDb();
  if (!db) return [];
  const term = `%${query.replace(/[%_]/g, "\\$&")}%`;
  const messageRows = await db
    .select({ id: messages.id, body: messages.body, createdAt: messages.createdAt, scope: messages.scope })
    .from(messages)
    .where(and(eq(messages.workspaceId, workspaceId), like(messages.body, term)))
    .orderBy(desc(messages.createdAt))
    .limit(20);

  const fileRows = await db
    .select({ id: workspaceFiles.id, filename: workspaceFiles.filename, kind: workspaceFiles.kind, storageUrl: workspaceFiles.storageUrl, createdAt: workspaceFiles.createdAt })
    .from(workspaceFiles)
    .where(and(eq(workspaceFiles.workspaceId, workspaceId), like(workspaceFiles.filename, term)))
    .orderBy(desc(workspaceFiles.createdAt))
    .limit(10);

  const taskRows = await db
    .select({ id: tasks.id, title: tasks.title, details: tasks.details, status: tasks.status, createdAt: tasks.createdAt })
    .from(tasks)
    .where(and(eq(tasks.workspaceId, workspaceId), or(like(tasks.title, term), like(tasks.details, term))))
    .orderBy(desc(tasks.createdAt))
    .limit(10);

  return [
    ...messageRows.map(row => ({ id: `msg-${row.id}`, type: "Message", title: row.body.length > 80 ? row.body.slice(0, 80) + "…" : row.body, detail: "Retained workspace discussion", url: null })),
    ...fileRows.map(row => ({ id: `file-${row.id}`, type: "File", title: row.filename, detail: `Shared project material · ${row.kind}`, url: row.storageUrl })),
    ...taskRows.map(row => ({ id: `task-${row.id}`, type: "Task", title: row.title, detail: `Workspace task · ${row.status}`, url: null })),
  ];
}

export async function createPandaNote(input: { ownerMemberId: number; workspaceId: number; storageKey: string; storageUrl: string; durationSeconds: 20; language: "en"; transcript: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(pandaNotes).values(input).$returningId();
  return result[0];
}

export async function listPandaNotesForOwner(ownerMemberId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pandaNotes).where(eq(pandaNotes.ownerMemberId, ownerMemberId)).orderBy(desc(pandaNotes.createdAt));
}

export async function getChatRoomById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(chatRooms).where(eq(chatRooms.id, id)).limit(1);
  return result[0];
}

export async function getOrCreateCommunityRoom(createdByMemberId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const existing = await db.select().from(chatRooms).where(eq(chatRooms.type, "community")).limit(1);
  if (existing[0]) return existing[0];
  const result = await db.insert(chatRooms).values({ type: "community", name: "General", createdByMemberId }).$returningId();
  const created = await getChatRoomById(result[0]!.id);
  if (!created) throw new Error("Community room creation did not return a record.");
  return created;
}

export async function isChatRoomMember(roomId: number, memberId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select({ id: chatRoomMembers.id }).from(chatRoomMembers).where(and(eq(chatRoomMembers.roomId, roomId), eq(chatRoomMembers.memberId, memberId))).limit(1);
  return result.length > 0;
}

export async function listChatRoomsForMember(memberId: number) {
  const db = await getDb();
  if (!db) return [];
  const communityRooms = await db.select().from(chatRooms).where(eq(chatRooms.type, "community"));
  const privateRooms = await db.select({ room: chatRooms }).from(chatRoomMembers).innerJoin(chatRooms, eq(chatRoomMembers.roomId, chatRooms.id)).where(eq(chatRoomMembers.memberId, memberId)).orderBy(desc(chatRooms.createdAt));
  return [...communityRooms, ...privateRooms.map(row => row.room)];
}

export async function createChatRoom(input: { type: "group" | "private"; name: string | null; createdByMemberId: number; memberIds: number[] }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(chatRooms).values({ type: input.type, name: input.name, createdByMemberId: input.createdByMemberId }).$returningId();
  const roomId = result[0]!.id;
  await db.insert(chatRoomMembers).values(input.memberIds.map(memberId => ({ roomId, memberId })));
  const room = await getChatRoomById(roomId);
  if (!room) throw new Error("Conversation creation did not return a record.");
  return room;
}

export async function listActiveRoomMessages(roomId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({ message: messages, author: members }).from(messages).innerJoin(members, eq(messages.authorMemberId, members.id)).where(and(eq(messages.roomId, roomId), or(isNull(messages.expiresAt), gt(messages.expiresAt, new Date())))).orderBy(messages.createdAt);
}

export async function createChatMessage(input: { roomId: number; scope: "community" | "group" | "private"; authorMemberId: number; body: string; expiresAt: Date }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(messages).values(input).$returningId();
  return result[0];
}

export async function purgeExpiredTemporaryMessages(now: Date = new Date()) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.delete(messages).where(lte(messages.expiresAt, now));
  return Number((result as unknown as [{ affectedRows?: number }])[0]?.affectedRows ?? 0);
}

export async function purgeExpiredDecisionPins(now: Date = new Date()) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.delete(messagePins).where(lte(messagePins.expiresAt, now));
  return Number((result as unknown as [{ affectedRows?: number }])[0]?.affectedRows ?? 0);
}

export async function listWorkspaceFiles(workspaceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workspaceFiles).where(eq(workspaceFiles.workspaceId, workspaceId)).orderBy(desc(workspaceFiles.createdAt));
}

export async function getWorkspaceFileById(fileId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(workspaceFiles).where(eq(workspaceFiles.id, fileId)).limit(1);
  return result[0];
}

export async function deleteWorkspaceFile(fileId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(workspaceFiles).where(eq(workspaceFiles.id, fileId));
}

export async function createWorkspaceFile(input: {
  workspaceId: number;
  uploadedByMemberId: number;
  kind: "markdown" | "project_file" | "code";
  filename: string;
  storageKey: string;
  storageUrl: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available.");
  const result = await db.insert(workspaceFiles).values(input).$returningId();
  return result[0];
}
