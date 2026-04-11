import type { SortGenerator, AlgorithmInfo } from "../types";
import { bubbleSort, info as bubbleSortInfo } from "./bubbleSort";

/**
 * Central registry of all available sorting algorithms.
 */
export const algorithms = {
  bubble: { generator: bubbleSort, info: bubbleSortInfo },
} satisfies Record<string, { generator: SortGenerator; info: AlgorithmInfo }>;

export type AlgorithmKey = keyof typeof algorithms;
export const ALGORITHM_KEYS = Object.keys(algorithms) as AlgorithmKey[];
