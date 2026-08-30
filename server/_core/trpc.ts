import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const requireMember = t.middleware(async opts => {
  const { ctx, next } = opts;
  const member = ctx.member;
  if (!member) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in with your Aadhavaan account to continue." });
  }
  return next({ ctx: { ...ctx, member } });
});

export const memberProcedure = t.procedure.use(requireMember);

export const leaderProcedure = memberProcedure.use(
  t.middleware(async opts => {
    const member = opts.ctx.member;
    if (!member || member.role !== "leader") {
      throw new TRPCError({ code: "FORBIDDEN", message: "This action is available to authorized team leaders only." });
    }
    return opts.next({ ctx: { ...opts.ctx, member } });
  }),
);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
