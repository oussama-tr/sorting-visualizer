import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useSortOrchestrator,
  stepAlgorithms,
  getFrameInterval,
} from "@/hooks/useSortOrchestrator";
import type { InternalState } from "@/hooks/useSortOrchestrator";
import { algorithms, ALGORITHM_KEYS } from "@/lib/algorithms";

/** Builds a fresh InternalState map with live generators for every algorithm. */
function createTestStates(input: number[]): Record<string, InternalState> {
  const states: Record<string, InternalState> = {};
  for (const key of ALGORITHM_KEYS) {
    states[key] = {
      generator: algorithms[key].generator([...input]),
      currentStep: { array: [...input] },
      stepCount: 0,
      done: false,
    };
  }

  return states;
}

describe("stepAlgorithms", () => {
  it("advances every algorithm's stepCount by at least 1", () => {
    const states = createTestStates([5, 3, 1, 4, 2]);
    stepAlgorithms(states, 5);
    for (const key of ALGORITHM_KEYS) {
      expect(states[key].stepCount).toBeGreaterThan(0);
    }
  });

  it("higher stepsPerFrame produces more steps in one call", () => {
    const slow = createTestStates([5, 4, 3, 2, 1]);
    const fast = createTestStates([5, 4, 3, 2, 1]);
    stepAlgorithms(slow, 1);
    stepAlgorithms(fast, 20);
    for (const key of ALGORITHM_KEYS) {
      expect(fast[key].stepCount).toBeGreaterThan(slow[key].stepCount);
    }
  });

  it("updates currentStep on each call", () => {
    const states = createTestStates([5, 3, 1, 4, 2]);
    const before = states[ALGORITHM_KEYS[0]].currentStep;
    stepAlgorithms(states, 5);
    expect(states[ALGORITHM_KEYS[0]].currentStep).not.toBe(before);
  });

  it("returns false while algorithms are still running", () => {
    const states = createTestStates([5, 3, 1, 4, 2]);
    expect(stepAlgorithms(states, 1)).toBe(false);
  });

  it("returns true and marks all algorithms done when exhausted", () => {
    const states = createTestStates([1]); // single element — finishes in one step
    let allDone = false;
    for (let i = 0; i < 10_000 && !allDone; i++) {
      allDone = stepAlgorithms(states, 100);
    }
    expect(allDone).toBe(true);
    for (const key of ALGORITHM_KEYS) {
      expect(states[key].done).toBe(true);
    }
  });

  it("does not advance algorithms that are already done", () => {
    const states = createTestStates([1]);
    for (let i = 0; i < 10_000; i++) {
      if (stepAlgorithms(states, 100)) break;
    }
    const frozen: Record<string, number> = {};
    for (const key of ALGORITHM_KEYS) frozen[key] = states[key].stepCount;

    stepAlgorithms(states, 100);

    for (const key of ALGORITHM_KEYS) {
      expect(states[key].stepCount).toBe(frozen[key]);
    }
  });

  it("does not advance algorithms whose generator is null", () => {
    const states = createTestStates([5, 3, 1, 4, 2]);
    for (const key of ALGORITHM_KEYS) states[key].generator = null;
    stepAlgorithms(states, 10);
    for (const key of ALGORITHM_KEYS) {
      expect(states[key].stepCount).toBe(0);
    }
  });
});

describe("getFrameInterval", () => {
  it("returns 16 for speeds below 10", () => {
    expect(getFrameInterval(1)).toBe(16);
    expect(getFrameInterval(9)).toBe(16);
  });

  it("returns 0 for speeds 10 and above", () => {
    expect(getFrameInterval(10)).toBe(0);
    expect(getFrameInterval(50)).toBe(0);
  });
});

describe("useSortOrchestrator", () => {
  // RAF mock — captures the scheduled callback in order for tests to trigger ticks manually
  let rafCallback: FrameRequestCallback | null = null;

  beforeEach(() => {
    rafCallback = null;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      rafCallback = cb;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** Triggers one animation frame tick. */
  function tick(time: number) {
    const cb = rafCallback;
    rafCallback = null;
    if (cb) act(() => cb(time));
  }

  /** Runs ticks until the loop stops scheduling new frames or maxTicks is hit. */
  function tickUntilDone(maxTicks = 200) {
    for (let i = 0; i < maxTicks; i++) {
      if (!rafCallback) break;
      tick((i + 1) * 100);
    }
  }

  const arr123 = [1, 2, 3];
  const arr312 = [3, 1, 2];
  const arr53142 = [5, 3, 1, 4, 2];

  // Timing override used to bypass the inter-frame floor
  const noDelay = () => 0;

  describe("initialization", () => {
    it("exposes a state entry for every registered algorithm", () => {
      const { result } = renderHook(() => useSortOrchestrator(arr123, 5));
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key]).toBeDefined();
      }
    });

    it("each algorithm starts with the source array", () => {
      const { result } = renderHook(() => useSortOrchestrator(arr312, 5));
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].currentStep?.array).toEqual(arr312);
      }
    });

    it("each algorithm starts with stepCount 0 and done false", () => {
      const { result } = renderHook(() => useSortOrchestrator(arr123, 5));
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBe(0);
        expect(result.current.algoStates[key].done).toBe(false);
      }
    });

    it("status is idle before start", () => {
      const { result } = renderHook(() => useSortOrchestrator(arr123, 5));
      expect(result.current.status).toBe("idle");
    });
  });

  describe("handleStart", () => {
    it("transitions status to running", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      expect(result.current.status).toBe("running");
    });

    it("schedules an animation frame", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      expect(rafCallback).not.toBeNull();
    });

    it("is a no-op when already running", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      const firstCb = rafCallback;
      act(() => result.current.handleStart());
      expect(rafCallback).toBe(firstCb);
    });

    it("is a no-op when already done", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      tickUntilDone();
      expect(result.current.status).toBe("done");
      act(() => result.current.handleStart());
      expect(result.current.status).toBe("done");
    });
  });

  describe("progression", () => {
    it("stepCount increases after a tick", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      tick(1000);
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBeGreaterThan(0);
      }
    });

    it("currentStep is updated after a tick", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      const snapshots = Object.fromEntries(
        ALGORITHM_KEYS.map((k) => [k, result.current.algoStates[k]?.currentStep])
      );
      act(() => result.current.handleStart());
      tick(1000);
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].currentStep).not.toBe(snapshots[key]);
      }
    });

    it("reschedules without advancing when the inter-frame interval has not elapsed", () => {
      const { result } = renderHook(() => useSortOrchestrator(arr53142, 1));
      act(() => result.current.handleStart());
      tick(0);
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBe(0);
      }
      expect(rafCallback).not.toBeNull();
    });
  });

  describe("completion", () => {
    it("all algorithms reach done = true", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      tickUntilDone();
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].done).toBe(true);
      }
    });

    it("status transitions to done when all algorithms finish", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      tickUntilDone();
      expect(result.current.status).toBe("done");
    });

    it("stops scheduling frames after completion", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      tickUntilDone();
      expect(rafCallback).toBeNull();
    });
  });

  describe("handleReset", () => {
    it("transitions status back to idle", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      act(() => result.current.handleReset());
      expect(result.current.status).toBe("idle");
    });

    it("resets stepCount and done for every algorithm", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      tick(1000);
      act(() => result.current.handleReset());
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBe(0);
        expect(result.current.algoStates[key].done).toBe(false);
      }
    });

    it("restores the source array", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      tick(1000);
      act(() => result.current.handleReset());
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].currentStep?.array).toEqual(arr53142);
      }
    });

    it("does not advance state if a stale frame fires after reset", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 10, noDelay)
      );
      act(() => result.current.handleStart());
      act(() => result.current.handleReset());
      expect(result.current.status).toBe("idle");
      const stepsBefore = Object.fromEntries(
        ALGORITHM_KEYS.map((k) => [k, result.current.algoStates[k].stepCount])
      );
      tick(1000);
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBe(stepsBefore[key]);
      }
    });

    it("works from done state (full run then reset)", () => {
      const { result } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      tickUntilDone();
      expect(result.current.status).toBe("done");
      act(() => result.current.handleReset());
      expect(result.current.status).toBe("idle");
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].stepCount).toBe(0);
      }
    });
  });

  describe("unmount", () => {
    it("cancels the in-flight animation frame when the hook unmounts", () => {
      const { result, unmount } = renderHook(() =>
        useSortOrchestrator(arr53142, 50, noDelay)
      );
      act(() => result.current.handleStart());
      
      const callsBefore = vi.mocked(cancelAnimationFrame).mock.calls.length;
      unmount();
      expect(vi.mocked(cancelAnimationFrame).mock.calls.length).toBeGreaterThan(callsBefore);
    });
  });

  describe("source array change", () => {
    it("re-initializes all algorithms when sourceArray changes", () => {
      const first = [1, 2, 3];
      const second = [4, 5, 6];
      const { result, rerender } = renderHook(
        ({ arr }: { arr: number[] }) => useSortOrchestrator(arr, 5),
        { initialProps: { arr: first } }
      );
      rerender({ arr: second });
      for (const key of ALGORITHM_KEYS) {
        expect(result.current.algoStates[key].currentStep?.array).toEqual(second);
        expect(result.current.algoStates[key].stepCount).toBe(0);
      }
    });

    it("resets status to idle when sourceArray changes mid-run", () => {
      const first = [1, 2, 3];
      const second = [4, 5, 6];
      const { result, rerender } = renderHook(
        ({ arr }: { arr: number[] }) => useSortOrchestrator(arr, 5, noDelay),
        { initialProps: { arr: first } }
      );
      act(() => result.current.handleStart());
      expect(result.current.status).toBe("running");
      rerender({ arr: second });
      expect(result.current.status).toBe("idle");
    });
  });
});
