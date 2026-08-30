import { describe, expect, it } from "vitest";
import { isWithinCmritCampus } from "./campus";

describe("CMRIT Bengaluru campus status", () => {
  it("labels the configured campus reference point as College", () => {
    expect(isWithinCmritCampus(12.9666, 77.7118)).toBe(true);
  });

  it("does not treat a distant Bengaluru point as College", () => {
    expect(isWithinCmritCampus(12.9352, 77.6245)).toBe(false);
  });
});
