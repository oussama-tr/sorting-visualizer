export function generateRandomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * size) + 1);
}

export function speedDescriptor(speed: number): string {
  if (speed <= 3)  return "very slow";
  if (speed <= 9)  return "slow";
  if (speed <= 20) return "normal";
  if (speed <= 35) return "fast";
  return "max";
}
