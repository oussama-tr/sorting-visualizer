import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Quick Sort",
  timeComplexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)" },
  spaceComplexity: "O(log n)",
};

/**
 * Quick Sort
 *
 * Selects a pivot (last element of each sub-array) and partitions elements
 * into those smaller than the pivot and those greater, placing the pivot at
 * its final sorted position. Recursively sorts both partitions in place.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state, compared indices,
 *              the active partition range, and confirmed sorted positions
 */
export function* quickSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;
  const sorted: number[] = [];

  /**
   * Partitions arr[low..high] around the last element as pivot, places the
   * pivot at its final position, then recurses on both sides.
   */
  function* quickSortHelper(low: number, high: number): Generator<SortStep, void, unknown> {
    if (low >= high) {
      // A sub-array of one element is already in its final position
      if (low === high) sorted.push(low);
      return;
    }

    const pivot = arr[high];
    // i is the boundary: everything at indices < i is less than pivot
    let i = low;

    for (let j = low; j < high; j++) {
      yield { array: [...arr], comparing: [j, high], sorted: [...sorted], activeRange: [low, high] };
      if (arr[j] < pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        yield { array: [...arr], swapping: [i, j], sorted: [...sorted], activeRange: [low, high] };
        i++;
      }
    }
    // Place pivot at position i — its final sorted position
    [arr[i], arr[high]] = [arr[high], arr[i]];
    sorted.push(i);
    yield { array: [...arr], swapping: [i, high], sorted: [...sorted], activeRange: [low, high] };

    yield* quickSortHelper(low, i - 1);
    yield* quickSortHelper(i + 1, high);
  }

  yield* quickSortHelper(0, n - 1);
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
