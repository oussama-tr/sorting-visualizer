"use client";

import { memo } from "react";
import type { SortStatus } from "@/hooks/useSortOrchestrator";
import { speedDescriptor } from "@/lib/utils";

interface ControlsBarProps {
  arraySize: number;
  speed: number;
  status: SortStatus;
  onArraySizeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSpeedChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerate: () => void;
  onStart: () => void;
  onReset: () => void;
}

function ControlsBar({
  arraySize,
  speed,
  status,
  onArraySizeChange,
  onSpeedChange,
  onGenerate,
  onStart,
  onReset,
}: ControlsBarProps) {
  const running = status === "running";

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="array-size" className="text-xs font-medium text-neutral-400">
          Array Size: {arraySize}
        </label>
        <input
          id="array-size"
          type="range"
          min={10}
          max={150}
          value={arraySize}
          onChange={onArraySizeChange}
          disabled={running}
          className="h-1.5 w-36 cursor-pointer accent-white disabled:opacity-40"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="speed" className="text-xs font-medium text-neutral-400">
          Speed: {speed}x{" "}
          <span className="text-neutral-600">{speedDescriptor(speed)}</span>
        </label>
        <input
          id="speed"
          type="range"
          min={1}
          max={50}
          value={speed}
          onChange={onSpeedChange}
          className="h-1.5 w-36 cursor-pointer accent-white"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={onGenerate}
          disabled={running}
          className="rounded-lg cursor-pointer border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
        >
          Shuffle
        </button>
        <button
          onClick={onStart}
          disabled={status !== "idle"}
          className="rounded-lg cursor-pointer bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-neutral-200 disabled:opacity-40"
        >
          Start
        </button>
        <button
          onClick={onReset}
          className="rounded-lg cursor-pointer border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default memo(ControlsBar);
