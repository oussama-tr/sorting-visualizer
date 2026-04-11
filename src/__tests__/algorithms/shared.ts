import { describe, it, expect } from "vitest";
import type { SortStep, SortGenerator } from "@/lib/types";

export const TEST_INPUTS: Record<string, number[]> = {
  basic:           [5, 3, 1, 4, 2],
  sorted:          [1, 2, 3, 4, 5],
  reversed:        [5, 4, 3, 2, 1],
  duplicates:      [3, 1, 3, 2, 3],
  all_identical:   [2, 2, 2, 2, 2],
  two_values:      [2, 1, 2, 1, 2],
  single:          [1],
  pair:            [2, 1],
};

/** Exhausts a sort generator and collects every yielded step into an array. */
export function collectSteps(gen: Generator<SortStep, void, unknown>): SortStep[] {
  return Array.from(gen);
}

/** Returns a deterministic shuffle of [1..n] using a seeded Fisher-Yates. */
function seededArray(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i + 1);
  let seed = 0xdeadbeef;

  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const j = (seed >>> 0) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

/** Registers all shared invariant tests for a single (label, input) pair. */
function registerSuite(label: string, input: number[], gen: SortGenerator): void {
  describe(label, () => {
    const steps = collectSteps(gen([...input]));
    const n = input.length;
    const expected = [...input].sort((a, b) => a - b);

    it("yields at least one step", () => {
      expect(steps.length).toBeGreaterThan(0);
    });

    it("final array is correctly sorted", () => {
      expect(steps.at(-1)!.array).toEqual(expected);
    });

    it("array length is preserved on every step", () => {
      for (const step of steps) {
        expect(step.array).toHaveLength(n);
      }
    });

    it("comparing and swapping are never both present in the same step", () => {
      for (const step of steps) {
        if (step.comparing !== undefined) {
          expect(step.swapping).toBeUndefined();
        }
        if (step.swapping !== undefined) {
          expect(step.comparing).toBeUndefined();
        }
      }
    });

    it("comparing indices are always in-bounds", () => {
      for (const step of steps) {
        if (!step.comparing) continue;
        expect(step.comparing).toHaveLength(2);
        for (const idx of step.comparing) {
          expect(idx).toBeGreaterThanOrEqual(0);
          expect(idx).toBeLessThan(n);
        }
      }
    });

    it("swapping indices are always in-bounds", () => {
      for (const step of steps) {
        if (!step.swapping) continue;
        expect(step.swapping).toHaveLength(2);
        for (const idx of step.swapping) {
          expect(idx).toBeGreaterThanOrEqual(0);
          expect(idx).toBeLessThan(n);
        }
      }
    });

    it("sorted indices are always in-bounds", () => {
      for (const step of steps) {
        if (!step.sorted) continue;
        for (const idx of step.sorted) {
          expect(idx).toBeGreaterThanOrEqual(0);
          expect(idx).toBeLessThan(n);
        }
      }
    });

    it("sorted indices only accumulate — they are never removed", () => {
      const seen = new Set<number>();
      for (const step of steps) {
        if (!step.sorted) continue;
        const current = new Set(step.sorted);
        for (const idx of seen) {
          expect(current.has(idx)).toBe(true);
        }
        for (const idx of step.sorted) seen.add(idx);
      }
    });

    it("final step sorted contains every index exactly once", () => {
      const lastSorted = steps.at(-1)!.sorted;
      expect(lastSorted).toBeDefined();
      const finalSet = new Set(lastSorted!);
      expect(finalSet.size).toBe(n);
      for (let i = 0; i < n; i++) {
        expect(finalSet.has(i)).toBe(true);
      }
    });

    it("activeRange is always a valid sub-range when present", () => {
      for (const step of steps) {
        if (!step.activeRange) continue;
        expect(step.activeRange).toHaveLength(2);
        expect(step.activeRange[0]).toBeGreaterThanOrEqual(0);
        expect(step.activeRange[1]).toBeLessThan(n);
        expect(step.activeRange[0]).toBeLessThanOrEqual(step.activeRange[1]);
      }
    });

    it("elements marked as sorted are at their correct final positions", () => {
      for (const step of steps) {
        if (!step.sorted) continue;
        for (const idx of step.sorted) {
          expect(step.array[idx]).toBe(expected[idx]);
        }
      }
    });

    it("each swapping step exchanges the two indicated values and leaves all others unchanged", () => {
      for (let s = 1; s < steps.length; s++) {
        if (!steps[s].swapping) continue;
        const [a, b] = steps[s].swapping!;
        const prev = steps[s - 1].array;
        const curr = steps[s].array;
        expect(curr[a]).toBe(prev[b]);
        expect(curr[b]).toBe(prev[a]);
        for (let j = 0; j < n; j++) {
          if (j !== a && j !== b) {
            expect(curr[j]).toBe(prev[j]);
          }
        }
      }
    });
  });
}

export function runSharedSuite(gen: SortGenerator): void {
  for (const [label, input] of Object.entries(TEST_INPUTS)) {
    registerSuite(label, input, gen);
  }

  describe("parametric sizes", () => {
    for (const n of [3, 4, 7, 8, 9, 15, 16, 17]) {
      registerSuite(`n=${n}`, seededArray(n), gen);
    }
  });
}
