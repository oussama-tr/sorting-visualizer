import { describe, it, expect } from "vitest";
import { selectionSort } from "@/lib/algorithms/selectionSort";
import { collectSteps, runSharedSuite, TEST_INPUTS } from "./shared";

describe("selectionSort", () => {
  runSharedSuite(selectionSort);

  describe("algorithm-specific behavior", () => {
    it("performs at most n-1 swaps regardless of input order", () => {
      for (const input of Object.values(TEST_INPUTS)) {
        const steps = collectSteps(selectionSort([...input]));
        const swapCount = steps.filter((s) => s.swapping !== undefined).length;
        expect(swapCount).toBeLessThanOrEqual(input.length - 1);
      }
    });
  });
});
