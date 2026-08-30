import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { publicMember, selfMember } from "./routers/account";

const mockStandardMember = {
  id: 101,
  platformUserId: 1,
  username: "alice.engineer",
  passwordHash: "salt:hash",
  displayName: "Alice Engineer",
  email: "alice@example.com",
  githubUrl: "https://github.com/alice",
  linkedinUrl: "https://linkedin.com/in/alice",
  role: "member" as const,
  status: "active" as const,
  location: "college" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockLeaderMember = {
  ...mockStandardMember,
  id: 102,
  username: "carol.leader",
  displayName: "Carol Leader",
  role: "leader" as const,
};

describe("Aadhavaan Server-Side Authorization Guards", () => {
  it("rejects unauthenticated requests to memberProcedure with UNAUTHORIZED", async () => {
    const unauthedCaller = appRouter.createCaller({
      member: null,
      user: null,
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    await expect(unauthedCaller.account.current()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(unauthedCaller.collaboration.workspaces.list()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("rejects standard members from leader-only procedures with FORBIDDEN", async () => {
    const memberCaller = appRouter.createCaller({
      member: mockStandardMember,
      user: null,
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    await expect(memberCaller.account.list()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(
      memberCaller.account.create({
        username: "bob.new",
        displayName: "Bob New",
        password: "securepassword123",
      })
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(
      memberCaller.account.resetPassword({
        memberId: 103,
        password: "newsecurepassword123",
      })
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(
      memberCaller.account.setStatus({
        memberId: 103,
        status: "disabled",
      })
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("ensures public member payload sanitization never exposes email or password", () => {
    const publicData = publicMember(mockStandardMember);
    expect(publicData).toHaveProperty("displayName", "Alice Engineer");
    expect(publicData).toHaveProperty("username", "alice.engineer");
    expect(publicData).toHaveProperty("role", "member");
    expect(publicData).toHaveProperty("location", "college");
    expect(publicData).not.toHaveProperty("email");
    expect(publicData).not.toHaveProperty("passwordHash");
    expect(publicData).not.toHaveProperty("platformUserId");

    const selfData = selfMember(mockStandardMember);
    expect(selfData).toHaveProperty("email", "alice@example.com");
    expect(selfData).not.toHaveProperty("passwordHash");
  });

  it("handles password reset requests generically without revealing user existence", async () => {
    const caller = appRouter.createCaller({
      member: null,
      user: null,
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    const nonExistentResult = await caller.account.requestPasswordReset({
      username: "nonexistent.user",
    });
    expect(nonExistentResult).toEqual({ accepted: true });
  });
});
