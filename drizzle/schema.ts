import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const memberRole = mysqlEnum("aadhavaan_member_role", ["member", "leader"]);
export const memberStatus = mysqlEnum("aadhavaan_member_status", ["active", "disabled"]);
export const locationStatus = mysqlEnum("aadhavaan_location_status", ["home", "college", "unknown"]);
export const workspaceStatus = mysqlEnum("aadhavaan_workspace_status", ["planning", "active", "archived"]);
export const messageScope = mysqlEnum("aadhavaan_message_scope", ["community", "group", "private", "workspace"]);
export const chatRoomType = mysqlEnum("aadhavaan_chat_room_type", ["community", "group", "private", "workspace"]);
export const pinDuration = mysqlEnum("aadhavaan_pin_duration", ["ten_minutes", "twenty_four_hours", "two_days"]);
export const taskStatus = mysqlEnum("aadhavaan_task_status", ["todo", "in_progress", "review", "done"]);
export const fileKind = mysqlEnum("aadhavaan_file_kind", ["markdown", "project_file", "code", "panda_clip"]);

export const members = mysqlTable("aadhavaan_members", {
  id: int("id").autoincrement().primaryKey(),
  platformUserId: int("platformUserId").references(() => users.id, { onDelete: "set null" }),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  displayName: varchar("displayName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }),
  githubUrl: varchar("githubUrl", { length: 500 }),
  linkedinUrl: varchar("linkedinUrl", { length: 500 }),
  role: memberRole.default("member").notNull(),
  status: memberStatus.default("active").notNull(),
  location: locationStatus.default("unknown").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workspaces = mysqlTable("aadhavaan_workspaces", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  status: workspaceStatus.default("planning").notNull(),
  ownerMemberId: int("ownerMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workspaceMemberships = mysqlTable("aadhavaan_workspace_memberships", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  memberId: int("memberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  canManageMembers: boolean("canManageMembers").default(false).notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export const chatRooms = mysqlTable("aadhavaan_chat_rooms", {
  id: int("id").autoincrement().primaryKey(),
  type: chatRoomType.notNull(),
  name: varchar("name", { length: 160 }),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "cascade" }),
  createdByMemberId: int("createdByMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const chatRoomMembers = mysqlTable("aadhavaan_chat_room_members", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().references(() => chatRooms.id, { onDelete: "cascade" }),
  memberId: int("memberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export const messages = mysqlTable("aadhavaan_messages", {
  id: int("id").autoincrement().primaryKey(),
  scope: messageScope.notNull(),
  roomId: int("roomId").references(() => chatRooms.id, { onDelete: "cascade" }),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "cascade" }),
  authorMemberId: int("authorMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  parentMessageId: int("parentMessageId"),
  body: text("body").notNull(),
  codeLanguage: varchar("codeLanguage", { length: 30 }),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const messagePins = mysqlTable("aadhavaan_message_pins", {
  id: int("id").autoincrement().primaryKey(),
  messageId: int("messageId").notNull().references(() => messages.id, { onDelete: "cascade" }),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  duration: pinDuration.notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdByMemberId: int("createdByMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tasks = mysqlTable("aadhavaan_tasks", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  details: text("details"),
  status: taskStatus.default("todo").notNull(),
  assigneeMemberId: int("assigneeMemberId").references(() => members.id, { onDelete: "set null" }),
  dueAt: timestamp("dueAt"),
  createdByMemberId: int("createdByMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workspaceFiles = mysqlTable("aadhavaan_workspace_files", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  uploadedByMemberId: int("uploadedByMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  kind: fileKind.default("project_file").notNull(),
  filename: varchar("filename", { length: 255 }).notNull(),
  storageKey: varchar("storageKey", { length: 500 }).notNull(),
  storageUrl: varchar("storageUrl", { length: 1000 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }).notNull(),
  sizeBytes: int("sizeBytes").notNull(),
  retainedUntilProjectDeletion: boolean("retainedUntilProjectDeletion").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const pandaNotes = mysqlTable("aadhavaan_panda_notes", {
  id: int("id").autoincrement().primaryKey(),
  ownerMemberId: int("ownerMemberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  workspaceId: int("workspaceId").references(() => workspaces.id, { onDelete: "set null" }),
  storageKey: varchar("storageKey", { length: 500 }).notNull(),
  storageUrl: varchar("storageUrl", { length: 1000 }).notNull(),
  durationSeconds: int("durationSeconds").notNull(),
  language: varchar("language", { length: 12 }).notNull(),
  transcript: text("transcript"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const passwordResetRequests = mysqlTable("aadhavaan_password_reset_requests", {
  id: int("id").autoincrement().primaryKey(),
  memberId: int("memberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  status: mysqlEnum("aadhavaan_reset_status", ["requested", "fulfilled", "cancelled"]).default("requested").notNull(),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  fulfilledAt: timestamp("fulfilledAt"),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Member = typeof members.$inferSelect;
export type Workspace = typeof workspaces.$inferSelect;
