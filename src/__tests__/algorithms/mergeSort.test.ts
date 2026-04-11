import { describe, it, expect } from "vitest";
import { mergeSort } from "@/lib/algorithms/mergeSort";
import { collectSteps, runSharedSuite, TEST_INPUTS } from "./shared";

describe("mergeSort", () => {
  runSharedSuite(mergeSort);

  describe("algorithm-specific behavior", () => {
    it("every intermediate step carries an activeRange", () => {
      const steps = collectSteps(mergeSort([5, 3, 1, 4, 2]));
      for (const step of steps.slice(0, -1)) {
        expect(step.activeRange).toBeDefined();
      }
    });

    it("sorted field only appears on the final step", () => {
      const steps = collectSteps(mergeSort([5, 3, 1, 4, 2]));
      for (const step of steps.slice(0, -1)) {
        expect(step.sorted).toBeUndefined();
      }
      expect(steps.at(-1)!.sorted).toBeDefined();
    });

    it("each comparing step is immediately followed by a writing step", () => {
      for (const input of Object.values(TEST_INPUTS)) {
        const steps = collectSteps(mergeSort([...input]));
        for (let s = 0; s + 1 < steps.length; s++) {
          if (!steps[s].comparing) continue;
          expect(steps[s + 1].writing).toBeDefined();
        }
      }
    });
  });
});
