import { describe, it, expect } from "vitest";
import { radixSort } from "@/lib/algorithms/radixSort";
import { collectSteps, runSharedSuite } from "./shared";

describe("radixSort", () => {
  runSharedSuite(radixSort);

  describe("algorithm-specific behavior", () => {
    it("activeRange always spans the full array when present", () => {
      const input = [5, 3, 1, 4, 2];
      const steps = collectSteps(radixSort([...input]));
      for (const step of steps) {
        if (!step.activeRange) continue;
        expect(step.activeRange).toEqual([0, input.length - 1]);
      }
    });

    it("sorted field only appears on the final step", () => {
      const steps = collectSteps(radixSort([5, 3, 1, 4, 2]));
      for (const step of steps.slice(0, -1)) {
        expect(step.sorted).toBeUndefined();
      }
      expect(steps.at(-1)!.sorted).toBeDefined();
    });

    it("never emits comparing or swapping (uses reading/writing instead)", () => {
      const steps = collectSteps(radixSort([5, 3, 1, 4, 2]));
      for (const step of steps) {
        expect(step.comparing).toBeUndefined();
        expect(step.swapping).toBeUndefined();
      }
    });

    it("reading indices are always in-bounds", () => {
      const input = [5, 3, 1, 4, 2];
      const steps = collectSteps(radixSort([...input]));
      for (const step of steps) {
        if (step.reading === undefined) continue;
        expect(step.reading).toBeGreaterThanOrEqual(0);
        expect(step.reading).toBeLessThan(input.length);
      }
    });

    it("writing indices are always in-bounds", () => {
      const input = [5, 3, 1, 4, 2];
      const steps = collectSteps(radixSort([...input]));
      for (const step of steps) {
        if (step.writing === undefined) continue;
        expect(step.writing).toBeGreaterThanOrEqual(0);
        expect(step.writing).toBeLessThan(input.length);
      }
    });
  });
});
