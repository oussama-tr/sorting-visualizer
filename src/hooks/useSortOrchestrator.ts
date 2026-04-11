"use client";

import { useReducer, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import { algorithms, ALGORITHM_KEYS } from "@/lib/algorithms";
import type { SortStep } from "@/lib/types";

export type SortStatus = "idle" | "running" | "done";

/** The slice of algorithm state exposed to consumers. */
export interface AlgorithmState {
  currentStep: SortStep | null;
  stepCount: number;
  done: boolean;
}

/** Extends AlgorithmState with the generator, kept internal to this hook. */
export type InternalState = AlgorithmState & {
  generator: Generator<SortStep, void, unknown> | null;
};

/**
 * Returns the minimum number of milliseconds that must elapse between frames.
 *
 * - Below speed 10 the loop throttles to ≈60 fps in order for slow passes to
 *   be visually perceptible.
 * - At speed 10 and above the delay is 0 — RAF runs as fast as the browser
 *   allows for maximum throughput.
 *
 * @param speed - Steps-per-frame value (1–50)
 * @returns     Milliseconds to wait between frames
 */
export function getFrameInterval(speed: number): number {
  return speed >= 10 ? 0 : 16;
}

/**
 * Advances each active algorithm independently by up to `stepsPerFrame`
 * generator steps. Mutates `states` in place and returns true only when all
 * generators are exhausted.
 *
 * @param states        - Mutable map of algorithm key → internal state
 * @param stepsPerFrame - Maximum generator steps to consume per call
 * @returns             True when all algorithms are done
 */
export function stepAlgorithms(
  states: Record<string, InternalState>,
  stepsPerFrame: number
): boolean {
  let allDone = true;

  for (const key of ALGORITHM_KEYS) {
    const state = states[key];
    if (state.done || !state.generator) continue;

    // Advance by up to stepsPerFrame steps
    for (let s = 0; s < stepsPerFrame; s++) {
      const result = state.generator.next();
      if (result.done) {
        state.done = true;
        break;
      }
      state.currentStep = result.value;
      state.stepCount++;
    }

    if (!state.done) allDone = false;
  }

  return allDone;
}

interface OrchestratorState {
  algoStates: Record<string, AlgorithmState>;
  status: SortStatus;
}

/** Shallow-merges partial updates into the previous state. */
function orchestratorReducer(
  prev: OrchestratorState,
  next: Partial<OrchestratorState>,
): OrchestratorState {
  return { ...prev, ...next };
}

interface Runtime {
  status: SortStatus;
  speed: number;
  getInterval: (speed: number) => number;
  states: Record<string, InternalState>;
  animFrame: number;
}

/**
 * useSortOrchestrator
 *
 * Drives a RAF loop that advances multiple sorting generators in lockstep.
 * Exposes controls for starting and resetting the visualisation, and publishes
 * per-algorithm state on every frame for the UI to consume.
 *
 * @param sourceArray - The array to sort
 * @param speed       - Steps to advance per frame (1–50)
 * @param getInterval - Timing strategy: given speed, returns minimum ms between
 *                      frames. Defaults to `getFrameInterval`.
 * @returns           Per-algorithm display state, playback status, and control handlers
 */
export function useSortOrchestrator(
  sourceArray: number[],
  speed: number,
  getInterval: (speed: number) => number = getFrameInterval,
) {
  const [{ algoStates, status }, dispatch] = useReducer(orchestratorReducer, {
    algoStates: {},
    status: "idle",
  });

  const runtimeRef = useRef<Runtime>({ status: "idle", speed, getInterval, states: {}, animFrame: 0 });

  // Sync latest prop values into the runtime object after every render.
  // Ensures RAF callback reads latest mutable configuration without stale closure values.
  useLayoutEffect(() => {
    runtimeRef.current.speed = speed;
    runtimeRef.current.getInterval = getInterval;
  }, [speed, getInterval]);

  const initStates = useCallback((arr: number[]) => {
    const rt = runtimeRef.current;
    // Prevent active RAF loop from continuing after state reset,
    // which would otherwise dispatch updates using outdated runtime state.
    cancelAnimationFrame(rt.animFrame);
    rt.status = "idle";

    const states: Record<string, InternalState> = {};
    for (const key of ALGORITHM_KEYS) {
      states[key] = { generator: null, currentStep: { array: [...arr] }, stepCount: 0, done: false };
    }
    rt.states = states;
    dispatch({ status: "idle", algoStates: toPublic(states) });
  }, []);

  useEffect(() => { initStates(sourceArray); }, [sourceArray, initStates]);

  // Cancel any in-flight frame on unmount
  useEffect(() => () => { cancelAnimationFrame(runtimeRef.current.animFrame); }, []);

  const handleStart = useCallback(() => {
    const rt = runtimeRef.current;
    if (rt.status !== "idle") return;

    // Seed each algorithm with its own copy of the source array
    const states: Record<string, InternalState> = {};
    for (const key of ALGORITHM_KEYS) {
      states[key] = {
        generator: algorithms[key].generator([...sourceArray]),
        currentStep: { array: [...sourceArray] },
        stepCount: 0,
        done: false,
      };
    }
    rt.states = states;
    rt.status = "running";
    dispatch({ status: "running", algoStates: toPublic(states) });

    let lastTime = 0;

    const tick = (timestamp: number) => {
      if (rt.status !== "running") return;

      const interval = rt.getInterval(rt.speed);
      if (timestamp - lastTime < interval) {
        rt.animFrame = requestAnimationFrame(tick);
        return;
      }
      lastTime = timestamp;

      const allDone = stepAlgorithms(rt.states, rt.speed);

      if (allDone) {
        rt.status = "done";
        dispatch({ status: "done", algoStates: toPublic(rt.states) });
      } else {
        dispatch({ algoStates: toPublic(rt.states) });
        rt.animFrame = requestAnimationFrame(tick);
      }
    };

    rt.animFrame = requestAnimationFrame(tick);
  }, [sourceArray]);

  const handleReset = useCallback(() => {
    initStates(sourceArray);
  }, [sourceArray, initStates]);

  return { algoStates, status, handleStart, handleReset };
}

/**
 * Strips the internal generator from each state entry before handing it to
 * the UI — consumers should not call `.next()` directly.
 */
function toPublic(states: Record<string, InternalState>): Record<string, AlgorithmState> {
  const out: Record<string, AlgorithmState> = {};
  for (const key of ALGORITHM_KEYS) {
    const { currentStep, stepCount, done } = states[key];
    out[key] = { currentStep, stepCount, done };
  }
  return out;
}
