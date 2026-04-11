import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Insertion Sort",
  timeComplexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)" },
  spaceComplexity: "O(1)",
};

/**
 * Insertion Sort
 *
 * Builds a sorted left portion one element at a time. For each new element,
 * holds it as a key and shifts sorted elements rightward until the correct
 * insertion point is found, then places the key there.
 *
 * @param array - Input array of positive integers to sort
 * @yields      SortStep reflecting the current array state and which indices
 *              are being compared, written, or confirmed sorted
 */
export function* insertionSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    yield { array: [...arr], reading: i };
    // Shift elements that are greater than key one position to the right
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      yield { array: [...arr], comparing: [j, j + 1], writing: j + 1 };
      j--;
    }
    // Place key in its correct position
    arr[j + 1] = key;
    yield { array: [...arr], writing: j + 1 };
  }
  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}