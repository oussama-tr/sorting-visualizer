import { BAR_COLORS } from "@/lib/constants";

const ENTRIES = [
  { color: BAR_COLORS.default, label: "Default" },
  { color: BAR_COLORS.comparing, label: "Compare / Read" },
  { color: BAR_COLORS.swapping, label: "Swap / Write" },
  { color: BAR_COLORS.sorted, label: "Sorted" },
] as const;

export default function BarLegend() {
  return (
    <div className="flex gap-4 text-xs text-neutral-400">
      {ENTRIES.map(({ color, label }) => (
        <span key={label} className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: color }}
          />
          {label}
        </span>
      ))}
    </div>
  );
}
