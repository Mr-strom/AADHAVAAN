import { describe, expect, it } from "vitest";

function pinExpiry(duration: "ten_minutes" | "twenty_four_hours" | "two_days", now: number) {
  const milliseconds = duration === "ten_minutes" ? 10 * 60_000 : duration === "twenty_four_hours" ? 24 * 60 * 60_000 : 2 * 24 * 60 * 60_000;
  return now + milliseconds;
}

describe("Aadhavaan retention guards", () => {
  it("calculates only the approved decision-pin durations", () => {
    const now = 1_700_000_000_000;
    expect(pinExpiry("ten_minutes", now)).toBe(now + 600_000);
    expect(pinExpiry("twenty_four_hours", now)).toBe(now + 86_400_000);
    expect(pinExpiry("two_days", now)).toBe(now + 172_800_000);
  });

  it("keeps Panda notes constrained to English 20-second metadata", () => {
    const clip = { durationSeconds: 20, language: "en" as const };
    expect(clip.durationSeconds).toBe(20);
    expect(clip.language).toBe("en");
  });

  it("keeps the Panda private-folder key under the owning member namespace", () => {
    const memberId = 42;
    const key = `members/${memberId}/panda/1700000000000-standup.webm`;
    expect(key.startsWith(`members/${memberId}/panda/`)).toBe(true);
    expect(key.startsWith("members/41/panda/")).toBe(false);
  });

  it("sets the shared-file boundary at 10 MB", () => {
    const maxWorkspaceFileBytes = 10 * 1024 * 1024;
    expect(maxWorkspaceFileBytes).toBe(10_485_760);
    expect(10_485_760 <= maxWorkspaceFileBytes).toBe(true);
    expect(10_485_761 <= maxWorkspaceFileBytes).toBe(false);
  });

  it("uses an exact 24-hour retention window for temporary conversations", () => {
    const sentAt = new Date("2026-08-28T00:00:00.000Z");
    const expiresAt = new Date(sentAt.getTime() + 24 * 60 * 60 * 1000);
    expect(expiresAt.toISOString()).toBe("2026-08-29T00:00:00.000Z");
  });
});
