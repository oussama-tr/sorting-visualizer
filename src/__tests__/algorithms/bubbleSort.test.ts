import { describe, it, expect } from "vitest";
import { bubbleSort } from "@/lib/algorithms/bubbleSort";
import { collectSteps, runSharedSuite } from "./shared";

describe("bubbleSort", () => {
  runSharedSuite(bubbleSort);

  describe("algorithm-specific behavior", () => {
    it("produces no swapping steps when input is already sorted", () => {
      const steps = collectSteps(bubbleSort([1, 2, 3, 4, 5]));
      expect(steps.some((s) => s.swapping !== undefined)).toBe(false);
    });
  });
});
