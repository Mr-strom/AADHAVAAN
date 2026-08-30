import { describe, expect, it } from "vitest";
import { isWithinCmritCampus } from "../shared/campus";

describe("CMRIT Bengaluru campus-only status", () => {
  it("identifies the configured campus point without retaining an exact user location", () => {
    expect(isWithinCmritCampus(12.9666, 77.7118)).toBe(true);
  });

  it("returns false for a distant Bengaluru point so status remains broad and unknown", () => {
    expect(isWithinCmritCampus(12.9352, 77.6245)).toBe(false);
  });
});
