import type { SortStep, AlgorithmInfo } from "../types";

export const info: AlgorithmInfo = {
  name: "Radix Sort",
  timeComplexity: { best: "O(nk)", average: "O(nk)", worst: "O(nk)" },
  spaceComplexity: "O(n + k)",
};

/**
 * Radix Sort — LSD (Least Significant Digit), base 10
 *
 * A non-comparison sort that processes one decimal digit at a time, starting
 * from the least significant. Uses counting sort as a stable subroutine on
 * each digit position, ensuring that relative order from prior passes is
 * preserved as more significant digits are considered.
 *
 * @param array - Input array of non-negative integers to sort
 * @yields      SortStep reflecting the current array state and which index is
 *              being read or written back
 */
export function* radixSort(array: number[]): Generator<SortStep, void, unknown> {
  const arr = [...array];
  const n = arr.length;
  const max = Math.max(...arr);
  let exp = 1; // Current digit position: 1 = units, 10 = tens, 100 = hundreds, …

  while (Math.floor(max / exp) > 0) {
    const output = new Array(n).fill(0);
    const count = new Array(10).fill(0); // Frequency of each digit 0–9

    // Count the occurrences of each digit at the current position
    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      count[digit]++;
      yield { array: [...arr], reading: i, activeRange: [0, n - 1] };
    }

    // Convert counts to prefix sums
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    // Fill output array right-to-left to preserve stability — elements with
    // the same digit keep the relative order they had from previous passes.
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(arr[i] / exp) % 10;
      output[count[digit] - 1] = arr[i];
      count[digit]--;
      yield { array: [...arr], reading: i, activeRange: [0, n - 1] };
    }

    // Copy the digit-sorted output back into arr
    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
      yield { array: [...arr], writing: i, activeRange: [0, n - 1] };
    }

    exp *= 10; // Advance to the next digit position
  }

  yield { array: [...arr], sorted: Array.from({ length: n }, (_, i) => i) };
}
