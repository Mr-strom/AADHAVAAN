import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createMemberSessionToken, hashPassword, MEMBER_SESSION_COOKIE, memberCookieOptions, verifyPassword } from "../aadhavaanAuth";
import {
  countMembers,
  createMember,
  createPasswordResetRequest,
  getMemberByUsername,
  listMembers,
  updateMemberById,
  updateMemberPassword,
} from "../db";
import { leaderProcedure, memberProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc";

const username = z.string().trim().min(3).max(64).regex(/^[a-z0-9._-]+$/i, "Use letters, numbers, dots, hyphens, or underscores only.").transform(value => value.toLowerCase());
const password = z.string().min(10).max(128);

export function publicMember(member: { id: number; username: string; displayName: string; role: "member" | "leader"; location: "home" | "college" | "unknown"; githubUrl: string | null; linkedinUrl: string | null }) {
  return { id: member.id, username: member.username, displayName: member.displayName, role: member.role, location: member.location, githubUrl: member.githubUrl, linkedinUrl: member.linkedinUrl };
}

export function selfMember(member: { id: number; username: string; displayName: string; role: "member" | "leader"; location: "home" | "college" | "unknown"; githubUrl: string | null; linkedinUrl: string | null; email: string | null }) {
  return { ...publicMember(member), email: member.email };
}

type CookieResponse = { cookie: (name: string, value: string, options: Record<string, unknown>) => unknown };

async function establishMemberSession(memberId: number, res: CookieResponse) {
  const token = await createMemberSessionToken(memberId);
  res.cookie(MEMBER_SESSION_COOKIE, token, memberCookieOptions());
}

export const accountRouter = router({
  session: publicProcedure.query(({ ctx }) => ctx.member ? selfMember(ctx.member) : null),
  current: memberProcedure.query(({ ctx }) => selfMember(ctx.member)),

  login: publicProcedure.input(z.object({ username, password: z.string().min(1).max(128) })).mutation(async ({ ctx, input }) => {
    const member = await getMemberByUsername(input.username);
    const valid = member?.status === "active" && await verifyPassword(input.password, member.passwordHash);
    if (!valid || !member) throw new TRPCError({ code: "UNAUTHORIZED", message: "The username or password is not valid." });
    await establishMemberSession(member.id, ctx.res);
    return selfMember(member);
  }),

  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(MEMBER_SESSION_COOKIE, memberCookieOptions());
    return { success: true };
  }),

  requestPasswordReset: publicProcedure.input(z.object({ username })).mutation(async ({ input }) => {
    const member = await getMemberByUsername(input.username);
    if (member?.status === "active") await createPasswordResetRequest(member.id);
    return { accepted: true };
  }),

  bootstrapFirstLeader: protectedProcedure.input(z.object({ username, displayName: z.string().trim().min(2).max(100), password })).mutation(async ({ ctx, input }) => {
    if ((await countMembers()) > 0) throw new TRPCError({ code: "FORBIDDEN", message: "Aadhavaan has already been initialized." });
    const member = await createMember({
      username: input.username,
      passwordHash: await hashPassword(input.password),
      displayName: input.displayName,
      role: "leader",
      platformUserId: ctx.user.id,
    });
    await establishMemberSession(member.id, ctx.res as CookieResponse);
    return selfMember(member);
  }),

  updateOwnProfile: memberProcedure.input(z.object({
    displayName: z.string().trim().min(2).max(100),
    email: z.string().email().max(320).nullable(),
    githubUrl: z.string().url().max(500).nullable(),
    linkedinUrl: z.string().url().max(500).nullable(),
  })).mutation(async ({ ctx, input }) => {
    const member = await updateMemberById(ctx.member.id, input);
    if (!member) throw new TRPCError({ code: "NOT_FOUND", message: "Member profile not found." });
    return publicMember(member);
  }),

  updateOwnLocation: memberProcedure.input(z.object({ location: z.enum(["home", "college", "unknown"]) })).mutation(async ({ ctx, input }) => {
    const member = await updateMemberById(ctx.member.id, input);
    if (!member) throw new TRPCError({ code: "NOT_FOUND", message: "Member profile not found." });
    return publicMember(member);
  }),

  changeOwnPassword: memberProcedure.input(z.object({ currentPassword: z.string().min(1), newPassword: password })).mutation(async opts => {
    const { ctx, input } = opts;
    const valid = await verifyPassword(input.currentPassword, ctx.member.passwordHash);
    if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Your current password is not valid." });
    await updateMemberPassword(ctx.member.id, await hashPassword(input.newPassword));
    return { success: true };
  }),

  list: leaderProcedure.query(async () => listMembers()),

  create: leaderProcedure.input(z.object({
    username,
    displayName: z.string().trim().min(2).max(100),
    password,
    email: z.string().email().max(320).nullable().optional(),
  })).mutation(async opts => {
    const { input } = opts;
    const existing = await getMemberByUsername(input.username);
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "That permanent username is already in use." });
    return publicMember(await createMember({ ...input, passwordHash: await hashPassword(input.password), role: "member" }));
  }),

  resetPassword: leaderProcedure.input(z.object({ memberId: z.number().int().positive(), password })).mutation(async opts => {
    const { input } = opts;
    await updateMemberPassword(input.memberId, await hashPassword(input.password));
    return { success: true };
  }),

  setStatus: leaderProcedure.input(z.object({ memberId: z.number().int().positive(), status: z.enum(["active", "disabled"]) })).mutation(async opts => {
    const { input } = opts;
    const member = await updateMemberById(input.memberId, { status: input.status });
    if (!member) throw new TRPCError({ code: "NOT_FOUND", message: "Member account not found." });
    return publicMember(member);
  }),
});
