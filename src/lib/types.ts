export interface SortStep {
  array: number[];
  comparing?: [number, number];
  swapping?: [number, number];
  sorted?: number[];
  activeRange?: [number, number];
  reading?: number;
  writing?: number;
}

export interface AlgorithmInfo {
  name: string;
  timeComplexity: { best: string; average: string; worst: string };
  spaceComplexity: string;
}

export type SortGenerator = (array: number[]) => Generator<SortStep, void, unknown>;
