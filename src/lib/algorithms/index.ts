import type { SortGenerator, AlgorithmInfo } from "../types";
import { bubbleSort, info as bubbleSortInfo } from "./bubbleSort";
import { selectionSort, info as selectionSortInfo } from "./selectionSort";

/**
 * Central registry of all available sorting algorithms.
 */
export const algorithms = {
  bubble:    { generator: bubbleSort, info: bubbleSortInfo },
  selection: { generator: selectionSort, info: selectionSortInfo },
} satisfies Record<string, { generator: SortGenerator; info: AlgorithmInfo }>;

export type AlgorithmKey = keyof typeof algorithms;
export const ALGORITHM_KEYS = Object.keys(algorithms) as AlgorithmKey[];
