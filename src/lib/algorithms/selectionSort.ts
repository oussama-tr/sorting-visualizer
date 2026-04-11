import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Selection Sort",
  timeComplexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)" },
  spaceComplexity: "O(1)",
};

/**
 * Selection Sort
 *
 * Divides the array into a sorted left portion and an unsorted right portion.
 * On each pass, scans the unsorted portion to find the minimum element and
 * swaps it into the next sorted position.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state and which indices
 *              are being compared, swapped, or confirmed sorted
 */
export function* selectionSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;
  const sorted: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    // Scan the unsorted portion for the index of the minimum element
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { array: [...arr], comparing: [minIdx, j], sorted: [...sorted] };
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      yield { array: [...arr], swapping: [i, minIdx], sorted: [...sorted] };
    }
    // Position i now holds its correct final element
    sorted.push(i);
  }
  sorted.push(n - 1);
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
