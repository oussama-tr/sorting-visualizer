import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { render } from "@testing-library/react";
import CanvasRenderer from "@/components/dashboard/CanvasRenderer";
import { BAR_COLORS } from "@/lib/constants";
import type { SortStep } from "@/lib/types";

// ResizeObserver is not implemented in JSDOM.
// This stub synchronously triggers the callback on observe()
// to guarantee deterministic canvas initialization during tests.
class FakeResizeObserver {
  private cb: ResizeObserverCallback;
  constructor(cb: ResizeObserverCallback) { this.cb = cb; }
  observe() { this.cb([], this); }
  unobserve() {}
  disconnect() {}
}

beforeAll(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));
afterAll(() => vi.unstubAllGlobals());

/** Builds a minimal 2d-context mock. */
function makeMockCtx() {
  const recorded: string[] = [];
  const ctx: Record<string, unknown> = {
    fillStyle: BAR_COLORS.default,
    clearRect: vi.fn(),
    scale: vi.fn(),
  };
  ctx.fillRect = vi.fn(() => recorded.push(ctx.fillStyle as string));
  return { recorded, ctx: ctx as unknown as CanvasRenderingContext2D };
}

/** Renders CanvasRenderer with the given step and returns one fillStyle per bar. */
function renderColors(step: SortStep): string[] {
  const { recorded, ctx } = makeMockCtx();
  const spy = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(ctx as never);
  render(<CanvasRenderer step={step} maxValue={10} ariaLabel="test" />);
  spy.mockRestore();
  return recorded.slice(0, step.array.length);
}

describe("CanvasRenderer", () => {
  describe("base colors", () => {
    it("applies the correct color for every distinct role in a single step", () => {
      const step: SortStep = {
        array: [5, 8, 3, 6, 2],
        sorted: [0],
        writing: 1,
        comparing: [2, 3],
      };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.sorted);
      expect(colors[1]).toBe(BAR_COLORS.writing);
      expect(colors[2]).toBe(BAR_COLORS.comparing);
      expect(colors[3]).toBe(BAR_COLORS.comparing);
      expect(colors[4]).toBe(BAR_COLORS.default);
    });

    it("applies swapping color (red) to both swapping indices", () => {
      const step: SortStep = { array: [3, 6, 1], swapping: [0, 2] };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.swapping);
      expect(colors[1]).toBe(BAR_COLORS.default);
      expect(colors[2]).toBe(BAR_COLORS.swapping);
    });

    it("applies reading color (amber) to the reading index", () => {
      const step: SortStep = { array: [3, 6, 1], reading: 1 };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.default);
      expect(colors[1]).toBe(BAR_COLORS.reading);
      expect(colors[2]).toBe(BAR_COLORS.default);
    });
  });

  describe("color priority overrides", () => {
    it("sorted overrides swapping (green beats red)", () => {
      const step: SortStep = { array: [4, 7], sorted: [0], swapping: [0, 1] };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.sorted);
      expect(colors[0]).not.toBe(BAR_COLORS.swapping);
    });

    it("sorted overrides comparing (green beats amber)", () => {
      const step: SortStep = { array: [4, 7], sorted: [0], comparing: [0, 1] };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.sorted);
      expect(colors[0]).not.toBe(BAR_COLORS.comparing);
    });

    it("swapping overrides comparing (red beats amber)", () => {
      const step: SortStep = { array: [4, 7], swapping: [0, 1], comparing: [0, 1] };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.swapping);
      expect(colors[0]).not.toBe(BAR_COLORS.comparing);
    });

    it("writing overrides comparing (red beats amber)", () => {
      const step: SortStep = { array: [4, 7, 3], writing: 0, comparing: [0, 1] };
      const colors = renderColors(step);
      expect(colors[0]).toBe(BAR_COLORS.writing);
      expect(colors[0]).not.toBe(BAR_COLORS.comparing);
    });
  });
});
