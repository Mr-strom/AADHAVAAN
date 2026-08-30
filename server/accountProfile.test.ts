import { describe, expect, it } from "vitest";
import { publicMember, selfMember } from "./routers/account";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const member = { id: 8, username: "permanent.user", displayName: "Permanent User", role: "member" as const, location: "unknown" as const, githubUrl: null, linkedinUrl: null, email: "member@example.com" };

describe("Aadhavaan profile payload boundaries", () => {
  it("returns email to the authenticated member without exposing it in public member payloads", () => {
    expect(selfMember(member)).toMatchObject({ email: "member@example.com", username: "permanent.user" });
    expect(publicMember(member)).not.toHaveProperty("email");
  });

  it("returns null from the non-throwing session probe when no Aadhavaan member session exists", async () => {
    const caller = appRouter.createCaller({ member: null } as unknown as TrpcContext);
    await expect(caller.account.session()).resolves.toBeNull();
  });
});
