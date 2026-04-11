import { describe, it, expect } from "vitest";
import { heapSort } from "@/lib/algorithms/heapSort";
import { runSharedSuite, collectSteps, TEST_INPUTS } from "./shared";

describe("heapSort", () => {
  runSharedSuite(heapSort);

  it("emits sorted incrementally, not only on the final step", () => {
    const steps = collectSteps(heapSort(TEST_INPUTS.basic));
    const nonFinalStepsWithSorted = steps
      .slice(0, -1)
      .filter((s) => s.sorted && s.sorted.length > 0);
    expect(nonFinalStepsWithSorted.length).toBeGreaterThan(0);
  });
});
