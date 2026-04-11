import { describe, it, expect } from "vitest";
import { generateRandomArray, speedDescriptor } from "@/lib/utils";

describe("generateRandomArray", () => {
  it("returns an array of the requested length", () => {
    expect(generateRandomArray(1)).toHaveLength(1);
    expect(generateRandomArray(10)).toHaveLength(10);
    expect(generateRandomArray(50)).toHaveLength(50);
  });

  it("all values are in [1, size]", () => {
    const size = 100;
    for (const val of generateRandomArray(size)) {
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(size);
    }
  });

  it("all values are integers", () => {
    for (const val of generateRandomArray(50)) {
      expect(Number.isInteger(val)).toBe(true);
    }
  });

  it("produces different arrays across calls", () => {
    expect(generateRandomArray(20)).not.toEqual(generateRandomArray(20));
  });
});

describe("speedDescriptor", () => {
  it('returns "very slow" for speeds 1–3', () => {
    expect(speedDescriptor(1)).toBe("very slow");
    expect(speedDescriptor(3)).toBe("very slow");
  });

  it('returns "slow" for speeds 4–9', () => {
    expect(speedDescriptor(4)).toBe("slow");
    expect(speedDescriptor(9)).toBe("slow");
  });

  it('returns "normal" for speeds 10–20', () => {
    expect(speedDescriptor(10)).toBe("normal");
    expect(speedDescriptor(20)).toBe("normal");
  });

  it('returns "fast" for speeds 21–35', () => {
    expect(speedDescriptor(21)).toBe("fast");
    expect(speedDescriptor(35)).toBe("fast");
  });

  it('returns "max" for speeds above 35', () => {
    expect(speedDescriptor(36)).toBe("max");
    expect(speedDescriptor(50)).toBe("max");
  });
});
