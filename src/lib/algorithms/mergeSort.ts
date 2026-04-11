import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Merge Sort",
  timeComplexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)" },
  spaceComplexity: "O(n)",
};

/**
 * Merge Sort
 *
 * Recursively splits the array in half until each sub-array has a single
 * element (trivially sorted), then merges adjacent sub-arrays back together
 * in sorted order. Guarantees O(n log n) in all cases at the cost of O(n)
 * auxiliary space for the temporary left/right copies during each merge.
 * 
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state, compared indices,
 *              and the active sub-array range currently being merged
 */
export function* mergeSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;

  /**
   * Recursively sorts arr[start..end) in place, yielding a step for each
   * comparison and writing during the merge phase.
   */
  function* mergeSortHelper(start: number, end: number): Generator<SortStep, void, unknown> {
    if (end - start <= 1) return;

    const mid = Math.floor((start + end) / 2);
    yield* mergeSortHelper(start, mid);
    yield* mergeSortHelper(mid, end);

    // Copy both halves before overwriting arr during the merge
    const left = arr.slice(start, mid);
    const right = arr.slice(mid, end);
    let i = 0, j = 0, k = start;

    while (i < left.length && j < right.length) {
      yield { array: [...arr], comparing: [start + i, mid + j], activeRange: [start, end - 1] };
      const wi = k++;
      if (left[i] <= right[j]) {
        arr[wi] = left[i++];
      } else {
        arr[wi] = right[j++];
      }
      yield { array: [...arr], writing: wi, activeRange: [start, end - 1] };
    }
    // Drain whichever half still has remaining elements
    while (i < left.length) {
      const wi = k++;
      arr[wi] = left[i++];
      yield { array: [...arr], writing: wi, activeRange: [start, end - 1] };
    }
    while (j < right.length) {
      const wi = k++;
      arr[wi] = right[j++];
      yield { array: [...arr], writing: wi, activeRange: [start, end - 1] };
    }
  }

  yield* mergeSortHelper(0, n);
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
