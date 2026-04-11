import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Shell Sort",
  timeComplexity: { best: "O(n log n)", average: "~O(n^(3/2))", worst: "O(n²)" },
  spaceComplexity: "O(1)",
};

/**
 * Shell Sort
 *
 * A generalisation of insertion sort that sorts elements at decreasing gap
 * distances before doing a final gap-1 pass. Sorting at large gaps moves
 * elements close to their final position cheaply, so the concluding insertion
 * sort pass has very little work left to do.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state and which indices
 *              are being compared or swapped
 */
export function* shellSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;

  // Halve the gap each pass; at gap = 1 this reduces to a plain insertion sort
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    // Insertion sort over every sequence of elements spaced `gap` apart
    for (let i = gap; i < n; i++) {
      let j = i;
      yield { array: [...arr], comparing: [j, j - gap] };
      // Shift arr[j] leftward by gap-sized steps until it is in the right position
      while (j >= gap && arr[j - gap] > arr[j]) {
        [arr[j - gap], arr[j]] = [arr[j], arr[j - gap]];
        yield { array: [...arr], swapping: [j - gap, j] };
        j -= gap;
        if (j >= gap) {
          yield { array: [...arr], comparing: [j, j - gap] };
        }
      }
    }
  }
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
