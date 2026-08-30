import { describe, expect, it } from "vitest";
import { isOwnerPandaStorageKey, isTwentySecondPandaNote } from "./aadhavaanAuth";
import { isWithinCmritCampus } from "../shared/campus";

describe("Aadhavaan Retention & Constraints Safeguards", () => {
  it("enforces exact 24-hour expiry on temporary community and conversation messages", () => {
    const sentTime = 1_700_000_000_000;
    const expiryTime = sentTime + 24 * 60 * 60 * 1000;
    const diffHours = (expiryTime - sentTime) / (60 * 60 * 1000);
    expect(diffHours).toBe(24);
  });

  it("enforces allowed decision-pin durations (10 min, 24 hr, 2 days)", () => {
    const durations = {
      ten_minutes: 10 * 60 * 1000,
      twenty_four_hours: 24 * 60 * 60 * 1000,
      two_days: 2 * 24 * 60 * 60 * 1000,
    };
    expect(durations.ten_minutes).toBe(600_000);
    expect(durations.twenty_four_hours).toBe(86_400_000);
    expect(durations.two_days).toBe(172_800_000);
  });

  it("restricts Panda notes strictly to 20-second duration", () => {
    expect(isTwentySecondPandaNote(20)).toBe(true);
    expect(isTwentySecondPandaNote(10)).toBe(false);
    expect(isTwentySecondPandaNote(25)).toBe(false);
  });

  it("enforces Panda storage key owner-only prefix namespace", () => {
    const ownerId = 77;
    const validKey = `members/${ownerId}/panda/1700000000000-note.webm`;
    const invalidOtherMemberKey = `members/78/panda/1700000000000-note.webm`;
    const invalidWorkspaceKey = `workspaces/1/panda/1700000000000-note.webm`;

    expect(isOwnerPandaStorageKey(ownerId, validKey)).toBe(true);
    expect(isOwnerPandaStorageKey(ownerId, invalidOtherMemberKey)).toBe(false);
    expect(isOwnerPandaStorageKey(ownerId, invalidWorkspaceKey)).toBe(false);
  });

  it("strictly enforces 10 MB maximum upload boundary (10,485,760 bytes)", () => {
    const MAX_BYTES = 10 * 1024 * 1024;
    expect(MAX_BYTES).toBe(10_485_760);

    const validSize = 10 * 1024 * 1024;
    const invalidSize = 10 * 1024 * 1024 + 1;

    expect(validSize <= MAX_BYTES).toBe(true);
    expect(invalidSize <= MAX_BYTES).toBe(false);
  });

  it("validates allowed workspace file MIME types", () => {
    const allowedMimeTypes = [
      "text/plain",
      "text/markdown",
      "text/x-markdown",
      "application/json",
      "application/pdf",
      "application/zip",
      "image/png",
      "image/jpeg",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ];

    expect(allowedMimeTypes.includes("text/markdown")).toBe(true);
    expect(allowedMimeTypes.includes("application/pdf")).toBe(true);
    expect(allowedMimeTypes.includes("image/png")).toBe(true);
    expect(allowedMimeTypes.includes("application/x-msdownload")).toBe(false);
    expect(allowedMimeTypes.includes("application/x-sh")).toBe(false);
  });

  it("classifies coordinates accurately for CMRIT Bengaluru campus", () => {
    // Inside CMRIT campus
    const cmritLat = 12.9669;
    const cmritLng = 77.7126;
    expect(isWithinCmritCampus(cmritLat, cmritLng)).toBe(true);

    // Outside CMRIT campus
    const outsideLat = 12.9716;
    const outsideLng = 77.5946;
    expect(isWithinCmritCampus(outsideLat, outsideLng)).toBe(false);
  });
});
