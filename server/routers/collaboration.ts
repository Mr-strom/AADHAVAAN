import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { memberProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { transcribeAudio } from "../_core/voiceTranscription";
import { isOwnerPandaStorageKey } from "../aadhavaanAuth";
import { publicMember } from "./account";
import {
  addWorkspaceMember,
  createPandaNote,
  createChatMessage,
  createChatRoom,
  createWorkspaceFile,
  createTask,
  createWorkspace,
  createWorkspaceMessage,
  deleteWorkspaceFile,
  getChatRoomById,
  getMemberById,
  getOrCreateCommunityRoom,
  getWorkspaceById,
  getWorkspaceFileById,
  isChatRoomMember,
  isWorkspaceMember,
  listActiveRoomMessages,
  listChatRoomsForMember,
  listMembers,
  listPandaNotesForOwner,
  listActivePinsForWorkspace,
  listTasksForWorkspace,
  listWorkspaceFiles,
  listWorkspaceMembers,
  listWorkspaceMessages,
  listWorkspacesForMember,
  listWorkspacesForLeader,
  pinWorkspaceMessage,
  searchRetainedWorkspaceContent,
  updateTaskStatus,
} from "../db";

const workspaceInput = z.object({ workspaceId: z.number().int().positive() });
const pandaAudioInput = z.object({
  workspaceId: z.number().int().positive(),
  filename: z.string().trim().min(1).max(120),
  mimeType: z.enum(["audio/webm", "audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"]),
  durationSeconds: z.literal(20),
  audioBase64: z.string().min(1).max(14_000_000),
});
const workspaceFileInput = z.object({
  workspaceId: z.number().int().positive(),
  filename: z.string().trim().min(1).max(120),
  mimeType: z.enum(["text/plain", "text/markdown", "text/x-markdown", "application/json", "application/pdf", "application/zip", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]),
  kind: z.enum(["markdown", "project_file", "code"]),
  fileBase64: z.string().min(1).max(14_000_000),
});

async function assertWorkspaceAccess(member: { id: number; role: "member" | "leader" }, workspaceId: number) {
  const workspace = await getWorkspaceById(workspaceId);
  if (!workspace) throw new TRPCError({ code: "NOT_FOUND", message: "Workspace not found." });
  if (member.role === "leader") return workspace;
  if (!await isWorkspaceMember(workspaceId, member.id)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workspace." });
  }
  return workspace;
}

async function assertRoomAccess(member: { id: number }, roomId: number) {
  const room = await getChatRoomById(roomId);
  if (!room) throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found." });
  if (room.type !== "community" && !await isChatRoomMember(roomId, member.id)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this private conversation." });
  }
  return room;
}

export const collaborationRouter = router({
  community: router({
    room: memberProcedure.query(({ ctx }) => getOrCreateCommunityRoom(ctx.member.id)),

    listMembers: memberProcedure.query(async () => {
      const all = await listMembers();
      return all.filter(m => m.status === "active").map(publicMember);
    }),

    listMessages: memberProcedure.input(z.object({ roomId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const room = await assertRoomAccess(ctx.member, input.roomId);
      if (room.type !== "community") throw new TRPCError({ code: "BAD_REQUEST", message: "Use the conversation route for group and private chats." });
      const rows = await listActiveRoomMessages(room.id);
      return rows.map(({ message, author }) => ({ message, author: publicMember(author) }));
    }),

    sendMessage: memberProcedure.input(z.object({ roomId: z.number().int().positive(), body: z.string().trim().min(1).max(8000) })).mutation(async ({ ctx, input }) => {
      const room = await assertRoomAccess(ctx.member, input.roomId);
      if (room.type !== "community") throw new TRPCError({ code: "BAD_REQUEST", message: "Use the conversation route for group and private chats." });
      return createChatMessage({ roomId: room.id, scope: "community", authorMemberId: ctx.member.id, body: input.body, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    }),
  }),

  conversations: router({
    list: memberProcedure.query(({ ctx }) => listChatRoomsForMember(ctx.member.id)),

    createGroup: memberProcedure.input(z.object({ name: z.string().trim().min(2).max(160), memberIds: z.array(z.number().int().positive()).min(1).max(49) })).mutation(async ({ ctx, input }) => {
      const participantIds = Array.from(new Set([ctx.member.id, ...input.memberIds]));
      for (const memberId of participantIds) if (!await getMemberById(memberId)) throw new TRPCError({ code: "NOT_FOUND", message: "One or more members do not exist." });
      return createChatRoom({ type: "group", name: input.name, createdByMemberId: ctx.member.id, memberIds: participantIds });
    }),

    createPrivate: memberProcedure.input(z.object({ memberId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      if (!await getMemberById(input.memberId)) throw new TRPCError({ code: "NOT_FOUND", message: "Member account not found." });
      return createChatRoom({ type: "private", name: null, createdByMemberId: ctx.member.id, memberIds: Array.from(new Set([ctx.member.id, input.memberId])) });
    }),

    listMessages: memberProcedure.input(z.object({ roomId: z.number().int().positive() })).query(async ({ ctx, input }) => {
      await assertRoomAccess(ctx.member, input.roomId);
      const rows = await listActiveRoomMessages(input.roomId);
      return rows.map(({ message, author }) => ({ message, author: publicMember(author) }));
    }),

    sendMessage: memberProcedure.input(z.object({ roomId: z.number().int().positive(), body: z.string().trim().min(1).max(8000) })).mutation(async ({ ctx, input }) => {
      const room = await assertRoomAccess(ctx.member, input.roomId);
      if (room.type === "workspace") throw new TRPCError({ code: "BAD_REQUEST", message: "Use the workspace discussion route for workspace messages." });
      return createChatMessage({ roomId: room.id, scope: room.type, authorMemberId: ctx.member.id, body: input.body, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    }),
  }),

  workspaces: router({
    list: memberProcedure.query(async ({ ctx }) => {
      if (ctx.member.role === "leader") {
        return (await listWorkspacesForLeader()).map(workspace => ({ workspace, membership: null }));
      }
      return listWorkspacesForMember(ctx.member.id);
    }),

    listMembers: memberProcedure.input(workspaceInput).query(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const rows = await listWorkspaceMembers(input.workspaceId);
      return rows.map(({ member, membership }) => ({
        member: publicMember(member),
        canManageMembers: membership.canManageMembers,
        joinedAt: membership.joinedAt,
      }));
    }),

    create: memberProcedure.input(z.object({ name: z.string().trim().min(3).max(160), description: z.string().trim().max(2000).nullable() })).mutation(async ({ ctx, input }) => {
      return createWorkspace({ ...input, ownerMemberId: ctx.member.id });
    }),

    invite: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), memberId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const permitted = ctx.member.role === "leader" || await isWorkspaceMember(input.workspaceId, ctx.member.id, true);
      if (!permitted) throw new TRPCError({ code: "FORBIDDEN", message: "Only workspace managers can invite members." });
      if (!await getMemberById(input.memberId)) throw new TRPCError({ code: "NOT_FOUND", message: "Member account not found." });
      await addWorkspaceMember(input.workspaceId, input.memberId);
      return { success: true };
    }),
  }),

  messages: router({
    listWorkspace: memberProcedure.input(workspaceInput).query(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const rows = await listWorkspaceMessages(input.workspaceId);
      return rows.map(({ message, author }) => ({ message, author: publicMember(author) }));
    }),

    sendWorkspace: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), body: z.string().trim().min(1).max(8000), parentMessageId: z.number().int().positive().nullable().optional(), codeLanguage: z.string().trim().max(30).nullable().optional() })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      return createWorkspaceMessage({ ...input, authorMemberId: ctx.member.id });
    }),
  }),

  tasks: router({
    list: memberProcedure.input(workspaceInput).query(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const rows = await listTasksForWorkspace(input.workspaceId);
      return rows.map(({ task, assignee }) => ({
        task,
        assignee: assignee ? publicMember(assignee) : null,
      }));
    }),

    create: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), title: z.string().trim().min(2).max(180), details: z.string().trim().max(4000).nullable(), assigneeMemberId: z.number().int().positive().nullable(), dueAt: z.date().nullable() })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      if (input.assigneeMemberId && !await isWorkspaceMember(input.workspaceId, input.assigneeMemberId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Tasks may only be assigned to workspace members." });
      }
      return createTask({ ...input, createdByMemberId: ctx.member.id });
    }),

    updateStatus: memberProcedure.input(z.object({
      workspaceId: z.number().int().positive(),
      taskId: z.number().int().positive(),
      status: z.enum(["todo", "in_progress", "review", "done"]),
    })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      return updateTaskStatus(input.taskId, input.status);
    }),
  }),

  pins: router({
    list: memberProcedure.input(workspaceInput).query(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const rows = await listActivePinsForWorkspace(input.workspaceId);
      return rows.map(({ pin, message, creator }) => ({
        pin,
        message: { id: message.id, body: message.body },
        creator: publicMember(creator),
      }));
    }),
    create: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), messageId: z.number().int().positive(), duration: z.enum(["ten_minutes", "twenty_four_hours", "two_days"]) })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const milliseconds = input.duration === "ten_minutes" ? 10 * 60_000 : input.duration === "twenty_four_hours" ? 24 * 60 * 60_000 : 2 * 24 * 60 * 60_000;
      return pinWorkspaceMessage({ ...input, createdByMemberId: ctx.member.id, expiresAt: new Date(Date.now() + milliseconds) });
    }),
  }),

  search: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), query: z.string().trim().min(2).max(100) })).query(async ({ ctx, input }) => {
    await assertWorkspaceAccess(ctx.member, input.workspaceId);
    return searchRetainedWorkspaceContent(input.workspaceId, input.query);
  }),

  panda: router({
    listMine: memberProcedure.query(({ ctx }) => listPandaNotesForOwner(ctx.member.id)),
    register: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), storageKey: z.string().min(1).max(500), storageUrl: z.string().min(1).max(1000), durationSeconds: z.literal(20), language: z.literal("en"), transcript: z.string().trim().max(8000).nullable() })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      if (!isOwnerPandaStorageKey(ctx.member.id, input.storageKey)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Panda clips must be stored in the owner’s private Panda folder." });
      }
      return createPandaNote({ ...input, ownerMemberId: ctx.member.id });
    }),

    uploadAndTranscribe: memberProcedure.input(pandaAudioInput).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const audio = Buffer.from(input.audioBase64, "base64");
      if (!audio.length || audio.length > 10 * 1024 * 1024) {
        throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Panda clips must be valid audio files no larger than 10 MB." });
      }
      const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
      const { key, url } = await storagePut(`members/${ctx.member.id}/panda/${Date.now()}-${safeName}`, audio, input.mimeType);
      const transcription = await transcribeAudio({ audioUrl: url, language: "en", prompt: "Transcribe this short English workspace note accurately." });
      if ("error" in transcription) {
        throw new TRPCError({ code: "BAD_GATEWAY", message: "Panda could not transcribe this clip. Please try recording it again." });
      }
      if (transcription.language && transcription.language.toLowerCase() !== "en") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Panda accepts English notes only. The clip was not saved to your Panda folder." });
      }
      return createPandaNote({
        ownerMemberId: ctx.member.id,
        workspaceId: input.workspaceId,
        storageKey: key,
        storageUrl: url,
        durationSeconds: 20,
        language: "en",
        transcript: transcription.text?.trim() || null,
      });
    }),
  }),

  files: router({
    list: memberProcedure.input(workspaceInput).query(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      return listWorkspaceFiles(input.workspaceId);
    }),

    delete: memberProcedure.input(z.object({ workspaceId: z.number().int().positive(), fileId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const file = await getWorkspaceFileById(input.fileId);
      if (!file || file.workspaceId !== input.workspaceId) {
        throw new TRPCError({ code: "NOT_FOUND", message: "File not found in this workspace." });
      }
      const isManager = ctx.member.role === "leader" || await isWorkspaceMember(input.workspaceId, ctx.member.id, true);
      if (file.uploadedByMemberId !== ctx.member.id && !isManager) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only delete files you uploaded unless you are a workspace manager." });
      }
      await deleteWorkspaceFile(input.fileId);
      return { success: true };
    }),

    upload: memberProcedure.input(workspaceFileInput).mutation(async ({ ctx, input }) => {
      await assertWorkspaceAccess(ctx.member, input.workspaceId);
      const file = Buffer.from(input.fileBase64, "base64");
      if (!file.length || file.length > 10 * 1024 * 1024) {
        throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Shared workspace files must be 10 MB or smaller." });
      }
      const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
      const { key, url } = await storagePut(`workspaces/${input.workspaceId}/files/${Date.now()}-${safeName}`, file, input.mimeType);
      return createWorkspaceFile({
        workspaceId: input.workspaceId,
        uploadedByMemberId: ctx.member.id,
        kind: input.kind,
        filename: safeName,
        storageKey: key,
        storageUrl: url,
        mimeType: input.mimeType,
        sizeBytes: file.length,
      });
    }),
  }),
});
