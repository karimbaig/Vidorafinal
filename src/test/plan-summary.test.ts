import { describe, expect, it } from "vitest";
import { getPlanSummary } from "@/lib/plan-summary";
describe("Current plan allowances", () => {
  it("shows Free without inventing subscription credits", () => {
    expect(getPlanSummary(null)).toEqual({ name: "Free", totalCredits: 0, remainingCredits: 0 });
  });
  it("keeps unknown remaining subscription credits separate from the total", () => {
    expect(getPlanSummary("creator")).toEqual({
      name: "Creator",
      totalCredits: 100,
      remainingCredits: null,
    });
  });
});
