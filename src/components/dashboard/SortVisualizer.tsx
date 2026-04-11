"use client";

import { memo } from "react";
import type { SortStep } from "@/lib/types";
import CanvasRenderer from "./CanvasRenderer";

interface SortVisualizerProps {
  step: SortStep | null;
  maxValue: number;
  name: string;
  timeComplexity: { best: string; average: string; worst: string };
  spaceComplexity: string;
  stepCount: number;
  done: boolean;
}

function SortVisualizer({
  step,
  maxValue,
  name,
  timeComplexity,
  spaceComplexity,
  stepCount,
  done,
}: SortVisualizerProps) {
  const ariaLabel = done
    ? `${name} complete after ${stepCount} steps`
    : stepCount > 0
    ? `${name} running, step ${stepCount}`
    : `${name} idle`;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{name}</h3>
        {done && (
          <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
            Done
          </span>
        )}
      </div>
      <CanvasRenderer step={step} maxValue={maxValue} ariaLabel={ariaLabel} />
      <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs text-neutral-400">
        <span>
          Steps: <span className="tabular-nums text-neutral-200">{stepCount}</span>
        </span>
        <span>
          Best: <span className="text-neutral-200">{timeComplexity.best}</span>
        </span>
        <span>
          Avg: <span className="text-neutral-200">{timeComplexity.average}</span>
        </span>
        <span>
          Worst: <span className="text-neutral-200">{timeComplexity.worst}</span>
        </span>
        <span className="col-span-2">
          Space: <span className="text-neutral-200">{spaceComplexity}</span>
        </span>
      </div>
    </div>
  );
}

export default memo(SortVisualizer);
