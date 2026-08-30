import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { Member, User } from "../../drizzle/schema";
import { getMemberById } from "../db";
import { readMemberSessionId } from "../aadhavaanAuth";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  member: Member | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  let member: Member | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  const memberId = await readMemberSessionId(opts.req.headers.cookie);
  if (memberId) {
    member = await getMemberById(memberId) ?? null;
    if (member?.status !== "active") member = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    member,
  };
}
