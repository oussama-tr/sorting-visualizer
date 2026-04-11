import { describe, it, expect } from "vitest";
import { quickSort } from "@/lib/algorithms/quickSort";
import { collectSteps, runSharedSuite } from "./shared";

describe("quickSort", () => {
  runSharedSuite(quickSort);

  describe("algorithm-specific behavior", () => {
    it("every comparing and swapping step carries an activeRange", () => {
      const steps = collectSteps(quickSort([5, 3, 1, 4, 2]));
      for (const step of steps) {
        if (step.comparing !== undefined || step.swapping !== undefined) {
          expect(step.activeRange).toBeDefined();
        }
      }
    });
  });
});
