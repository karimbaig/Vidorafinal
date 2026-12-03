import { describe, expect, it } from "vitest";
import {
  clampImagePrompt,
  IMAGE_PROMPT_MAX_LENGTH,
  defaultModelForMode,
  getCreationCost,
  IMAGE_MODELS,
} from "@/lib/creation-options";

describe("creation configuration", () => {
  it("shows the current Creator Coin cost before each generation", () => {
    expect(getCreationCost("image")).toBe(10);
    expect(getCreationCost("voice")).toBe(15);
    expect(getCreationCost("video", "4s")).toBe(20);
    expect(getCreationCost("video", "6s")).toBe(30);
    expect(getCreationCost("video", "10s")).toBe(45);
  });

  it("starts each studio with a model from its own family", () => {
    expect(defaultModelForMode("image")).toBe("nano-banana-2");
    expect(defaultModelForMode("video")).toBe("seedance-2");
    expect(defaultModelForMode("voice")).toBe("vidora-voice-2");
    expect(IMAGE_MODELS.some((model) => model.name === "Nano Banana Pro")).toBe(true);
  });
});

describe("image prompt draft limit", () => {
  it("caps image prompts at 5,000 characters, including pasted drafts", () => {
    expect(IMAGE_PROMPT_MAX_LENGTH).toBe(5000);
    expect(clampImagePrompt("a".repeat(5001))).toBe("a".repeat(5000));
    expect(clampImagePrompt("A short prompt")).toBe("A short prompt");
  });
});
