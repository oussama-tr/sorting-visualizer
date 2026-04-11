import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Heap Sort",
  timeComplexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)" },
  spaceComplexity: "O(1)",
};

/**
 * Heap Sort
 *
 * First builds a max-heap from the array in O(n) time by heapifying from the
 * bottom up. Then repeatedly extracts the maximum element (the root) by
 * swapping it to the end of the unsorted portion and restoring the heap
 * property via heapify.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state and which indices
 *              are being compared, swapped, or confirmed sorted
 */
export function* heapSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;
  const sorted: number[] = [];

  /**
   * Restores the max-heap property for the subtree rooted at `root`,
   * considering only the first `size` elements as part of the active heap.
   */
  function* heapify(size: number, root: number): Generator<SortStep, void, unknown> {
    let largest = root;
    const left = 2 * root + 1;   // left child index in the implicit binary tree
    const right = 2 * root + 2;  // right child index

    if (left < size) {
      yield { array: [...arr], comparing: [largest, left], sorted: [...sorted] };
      if (arr[left] > arr[largest]) largest = left;
    }
    if (right < size) {
      yield { array: [...arr], comparing: [largest, right], sorted: [...sorted] };
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      yield { array: [...arr], swapping: [root, largest], sorted: [...sorted] };
      // Recursively fix the subtree that received the displaced root value
      yield* heapify(size, largest);
    }
  }

  // Build max-heap: start from the last non-leaf node and heapify upward to root
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(n, i);
  }

  // Extract: swap root (current max) with the last unsorted element,
  // shrink the heap by one, then restore the heap property
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    sorted.push(i);
    yield { array: [...arr], swapping: [0, i], sorted: [...sorted] };
    yield* heapify(i, 0);
  }
  sorted.push(0);
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
