import { describe, expect, it } from "vitest";
import { createMemberSessionToken, hashPassword, isOwnerPandaStorageKey, isTwentySecondPandaNote, readMemberSessionId, verifyPassword } from "./aadhavaanAuth";

describe("Aadhavaan member credentials", () => {
  it("hashes and verifies a password without accepting the wrong value", async () => {
    const hash = await hashPassword("a secure test password");
    await expect(verifyPassword("a secure test password", hash)).resolves.toBe(true);
    await expect(verifyPassword("another password", hash)).resolves.toBe(false);
  });

  it("reads a valid signed member session and rejects a tampered one", async () => {
    const secret = "aadhavaan-test-secret";
    const token = await createMemberSessionToken(42, secret);
    await expect(readMemberSessionId(`aadhavaan_member_session=${token}`, secret)).resolves.toBe(42);
    await expect(readMemberSessionId("aadhavaan_member_session=not-a-token", secret)).resolves.toBeNull();
  });

  it("limits Panda to an exact 20-second owner-private note", () => {
    expect(isTwentySecondPandaNote(20)).toBe(true);
    expect(isTwentySecondPandaNote(19)).toBe(false);
    expect(isOwnerPandaStorageKey(42, "members/42/panda/note.webm")).toBe(true);
    expect(isOwnerPandaStorageKey(42, "members/41/panda/note.webm")).toBe(false);
    expect(isOwnerPandaStorageKey(42, "workspaces/9/panda/note.webm")).toBe(false);
  });
});
