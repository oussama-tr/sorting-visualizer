"use client";

import { useState, useCallback, useMemo } from "react";
import { algorithms, ALGORITHM_KEYS } from "@/lib/algorithms";
import { generateRandomArray } from "@/lib/utils";
import { useSortOrchestrator } from "@/hooks/useSortOrchestrator";
import ControlsBar from "./ControlsBar";
import BarLegend from "./BarLegend";
import SortVisualizer from "./SortVisualizer";

const DEFAULT_SIZE = 50;
const DEFAULT_SPEED = 5;

export default function Dashboard() {
  const [arraySize, setArraySize] = useState(DEFAULT_SIZE);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [sourceArray, setSourceArray] = useState<number[]>(() =>
    generateRandomArray(DEFAULT_SIZE)
  );

  const { algoStates, status, handleStart, handleReset } = useSortOrchestrator(
    sourceArray,
    speed
  );

  const handleGenerate = useCallback(() => {
    if (status === "running") return;
    setSourceArray(generateRandomArray(arraySize));
  }, [status, arraySize]);

  const handleArraySizeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setArraySize(Number(e.target.value)),
    [],
  );
  const handleSpeedChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSpeed(Number(e.target.value)),
    [],
  );

  const maxValue = useMemo(() => Math.max(...sourceArray), [sourceArray]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Sorting Algorithms
        </h1>
        <p className="text-sm text-neutral-400">
          Visualize and compare how different sorting algorithms process the same
          dataset in real time.
        </p>
      </div>

      <ControlsBar
        arraySize={arraySize}
        speed={speed}
        status={status}
        onArraySizeChange={handleArraySizeChange}
        onSpeedChange={handleSpeedChange}
        onGenerate={handleGenerate}
        onStart={handleStart}
        onReset={handleReset}
      />

      <BarLegend />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ALGORITHM_KEYS.map((key) => {
          const state = algoStates[key];
          const { info } = algorithms[key];
          return (
            <SortVisualizer
              key={key}
              step={state?.currentStep ?? null}
              maxValue={maxValue}
              name={info.name}
              timeComplexity={info.timeComplexity}
              spaceComplexity={info.spaceComplexity}
              stepCount={state?.stepCount ?? 0}
              done={state?.done ?? false}
            />
          );
        })}
      </div>
    </div>
  );
}
