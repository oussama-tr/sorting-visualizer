"use client";

import { useRef, useEffect, useLayoutEffect, useCallback } from "react";
import type { SortStep } from "@/lib/types";
import { BAR_COLORS } from "@/lib/constants";

interface CanvasRendererProps {
  step: SortStep | null;
  maxValue: number;
  ariaLabel: string;
}

/**
 * CanvasRenderer
 *
 * Renders a single frame of a sort step as a bar chart on an HTML canvas.
 * The canvas is scaled for device pixel ratio and resizes to fit its container.
 *
 * Color encoding:
 * - Amber: elements being compared/read
 * - Red: elements being swapped/written
 * - Green: elements in final sorted position
 * - Grey: inactive elements
 */
export default function CanvasRenderer({ step, maxValue, ariaLabel }: CanvasRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mutable render state shared with draw() to avoid re-creating callbacks
  // on every render. Updated synchronously via useLayoutEffect.
  const renderRef = useRef<{ step: SortStep | null; maxValue: number; dpr: number }>({
    step,
    maxValue,
    dpr: 1,
  });
  useLayoutEffect(() => {
    renderRef.current.step = step;
    renderRef.current.maxValue = maxValue;
  }, [step, maxValue]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const { step: currentStep, maxValue: currentMaxValue, dpr } = renderRef.current;
    if (!canvas || !currentStep) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Convert from physical pixels to CSS pixels after DPR scaling
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    const { array, comparing, swapping, sorted, reading, writing } = currentStep;
    // O(1) membership lookup for sorted indices
    const sortedSet = sorted ? new Set(sorted) : null;
    const n = array.length;
    const barWidth = width / n;
    const gap = n > 80 ? 0 : 1; // Reduce visual gaps on dense arrays

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < n; i++) {
      const barHeight = (array[i] / currentMaxValue) * (height - 4);
      const x = i * barWidth;
      const y = height - barHeight;

      if (sortedSet?.has(i)) {
        ctx.fillStyle = BAR_COLORS.sorted;
      } else if (swapping && (i === swapping[0] || i === swapping[1])) {
        ctx.fillStyle = BAR_COLORS.swapping;
      } else if (i === writing) {
        ctx.fillStyle = BAR_COLORS.writing;
      } else if (comparing && (i === comparing[0] || i === comparing[1])) {
        ctx.fillStyle = BAR_COLORS.comparing;
      } else if (i === reading) {
        ctx.fillStyle = BAR_COLORS.reading;
      } else {
        ctx.fillStyle = BAR_COLORS.default;
      }

      ctx.fillRect(x + gap, y, barWidth - gap * 2, barHeight);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1;
      renderRef.current.dpr = dpr;
      const rect = canvas.getBoundingClientRect();
      // Synchronizes canvas size with layout size and device pixel ratio.
      // Resets drawing context scale on resize.
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
      draw();
    });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, [draw]);

  // Redraw whenever the step or value range changes
  useEffect(() => {
    draw();
  }, [step, maxValue, draw]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className="h-36 w-full rounded-md bg-neutral-900 sm:h-44"
    />
  );
}
