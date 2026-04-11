import type { SortGenerator, AlgorithmInfo } from "../types";
import { bubbleSort, info as bubbleSortInfo } from "./bubbleSort";
import { selectionSort, info as selectionSortInfo } from "./selectionSort";
import { insertionSort, info as insertionSortInfo } from "./insertionSort";
import { mergeSort, info as mergeSortInfo } from "./mergeSort";
import { quickSort, info as quickSortInfo } from "./quickSort";
import { heapSort, info as heapSortInfo } from "./heapSort";
import { radixSort, info as radixSortInfo } from "./radixSort";
import { shellSort, info as shellSortInfo } from "./shellSort";

/** Central registry of all available sorting algorithms. */
export const algorithms = {
  bubble:    { generator: bubbleSort, info: bubbleSortInfo },
  selection: { generator: selectionSort, info: selectionSortInfo },
  insertion: { generator: insertionSort, info: insertionSortInfo },
  merge:     { generator: mergeSort,     info: mergeSortInfo },
  quick:     { generator: quickSort,     info: quickSortInfo },
  heap:      { generator: heapSort,      info: heapSortInfo },
  radix:     { generator: radixSort,     info: radixSortInfo },
  shell:     { generator: shellSort,     info: shellSortInfo },
} satisfies Record<string, { generator: SortGenerator; info: AlgorithmInfo }>;

export type AlgorithmKey = keyof typeof algorithms;
export const ALGORITHM_KEYS = Object.keys(algorithms) as AlgorithmKey[];
