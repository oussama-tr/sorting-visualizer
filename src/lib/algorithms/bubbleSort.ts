import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Bubble Sort",
  timeComplexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)" },
  spaceComplexity: "O(1)",
};

/**
 * Bubble Sort
 *
 * Repeatedly walks the unsorted portion of the array, comparing each adjacent
 * pair and swapping them if out of order. After each full pass, the largest
 * remaining element has "bubbled up" to its final position at the right end.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state and which indices
 *              are being compared, swapped, or confirmed sorted
 */
export function* bubbleSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;
  const sorted: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    // After pass i, the element at n-1-i is guaranteed to be in its final position
    for (let j = 0; j < n - 1 - i; j++) {
      yield { array: [...arr], comparing: [j, j + 1], sorted: [...sorted] };
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        yield { array: [...arr], swapping: [j, j + 1], sorted: [...sorted] };
      }
    }
    sorted.push(n - 1 - i);
  }
  // After n-1 passes, index 0 holds the only remaining element — implicitly sorted
  sorted.push(0);
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
