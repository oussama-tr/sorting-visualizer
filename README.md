# Sorting Visualizer

A React-based system for concurrently executing and visualizing sorting algorithms. Multiple sorting algorithms run simultaneously, visualized side by side in real time. Each driven by an independent generator advancing on a shared `requestAnimationFrame` (RAF) loop.

**Live demo:** [sorting-visualizer](https://oussama-tr.github.io/sorting-visualizer/)

---

## Overview

The project is structured around a strict separation of three concerns: **algorithm execution**, **orchestration**, and **rendering**. Each layer is fully decoupled from the others.

Each sorting algorithm is implemented as a generator function that yields a `SortStep`; a snapshot of the array state annotated with the current operation.

```ts
function* mergeSort(array: number[]): Generator<SortStep, void, unknown> {
  // yields { array, comparing, swapping, sorted, activeRange } at each operation
  // the caller controls when and how fast to consume steps
}
```

`useSortOrchestrator` owns the runtime: it initializes one generator per algorithm and drives them within a single RAF loop. Each frame, it advances every generator by N steps (configured by the speed control) and dispatches the updated state to React in one atomic operation. The loop terminates once all generators are exhausted.

---

## Architecture

```mermaid
graph LR
    subgraph Generators
        G1[bubbleSort]
        G2[mergeSort]
        G3[quickSort]
        G4[heapSort]
        G5[...]
    end

    O[useSortOrchestrator] -->|.next × speed per frame| Generators
    Generators -->|SortStep| O
    O -->|dispatch — atomic| S[React state]
    S --> V1[SortVisualizer]
    S --> V2[SortVisualizer]
    S --> V3[...]
    V1 --> C1[CanvasRenderer]
    V2 --> C2[CanvasRenderer]
```

### Execution loop

```mermaid
sequenceDiagram
    participant Orch as useSortOrchestrator
    participant RAF
    participant Gens as generators
    participant React

    Orch->>RAF: requestAnimationFrame(tick)
    RAF->>Orch: tick(timestamp)
    Orch->>Orch: inter-frame interval check
    Orch->>Gens: .next() × speed, per generator
    Gens-->>Orch: SortStep
    alt all generators exhausted
        Orch->>React: dispatch — status "done"
    else running
        Orch->>React: dispatch — updated algoStates
        Orch->>RAF: requestAnimationFrame(tick)
    end
```

---

## Design decisions

- **Stale closure prevention.** The RAF callback closes over `runtimeRef` — a plain mutable object — rather than `speed` or `status` directly. `useLayoutEffect` syncs prop changes into the ref after every render, ensuring the loop always reads current values without being recreated between frames.

- **Atomic state updates via `useReducer`.** `algoStates` and `status` are managed in a single reducer so they update together in one dispatch. Using separate `useState` calls could result in frames rendering with inconsistent state, and would introduce `exhaustive-deps` violations since RAF callbacks cannot safely capture stale setter references.

- **Canvas rendering.** Each algorithm card renders through a `<canvas>` element with device pixel ratio scaling. For `k` algorithms at `n=150` and `speed=50`, the renderer is called up to k × 50 times per frame. DOM reconciliation at that frequency would be prohibitively expensive.

- **Dependency-injected timing for tests.** `getFrameInterval` is accepted as an optional third parameter by `useSortOrchestrator`. Tests pass `() => 0` to bypass the inter-frame floor and trigger RAF callbacks manually, enabling for fully deterministic tests.

- **Shared algorithm test suite.** `__tests__/algorithms/shared.ts` defines a parametric invariant suite — correctness, index bounds, sorted-set monotonicity, swap integrity — and runs it across multiple input cases per algorithm.

---

## Algorithms

| Algorithm | Time (best / avg / worst) | Space |
|---|---|---|
| Bubble Sort | O(n) / O(n²) / O(n²) | O(1) |
| Selection Sort | O(n²) / O(n²) / O(n²) | O(1) |
| Insertion Sort | O(n) / O(n²) / O(n²) | O(1) |
| Merge Sort | O(n log n) / O(n log n) / O(n log n) | O(n) |
| Quick Sort | O(n log n) / O(n log n) / O(n²) | O(log n) |
| Heap Sort | O(n log n) / O(n log n) / O(n log n) | O(1) |
| Shell Sort | O(n log n) / O(n^(3/2)) / O(n²) | O(1) |
| Radix Sort (LSD) | O(nk) / O(nk) / O(nk) | O(n + k) |

---

## Running locally

```bash
npm install
npm run dev
```

```bash
npm run test:run      # Run the test suite
npm run test:coverage # With coverage report
```

---

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Canvas API · Vitest · React Testing Library
