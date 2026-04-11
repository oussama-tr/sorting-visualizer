import { describe, it, expect } from "vitest";
import { shellSort } from "@/lib/algorithms/shellSort";
import { collectSteps, runSharedSuite } from "./shared";

describe("shellSort", () => {
  runSharedSuite(shellSort);

  describe("algorithm-specific behavior", () => {
    it("no step carries an activeRange", () => {
      const steps = collectSteps(shellSort([5, 3, 1, 4, 2]));
      for (const step of steps) {
        expect(step.activeRange).toBeUndefined();
      }
    });

    it("sorted field only appears on the final step", () => {
      const steps = collectSteps(shellSort([5, 3, 1, 4, 2]));
      for (const step of steps.slice(0, -1)) {
        expect(step.sorted).toBeUndefined();
      }
      expect(steps.at(-1)!.sorted).toBeDefined();
    });
  });
});
