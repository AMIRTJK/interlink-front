import { cn } from "@shared/lib";
import { formatHours } from "../../lib";
import { MUTED, TEXT } from "../common/classes";
import { getVizColor } from "./chartStyle";

interface ITipProps {
  active?: boolean;
  label?: string | number;
  payload?: { name?: string | number; value?: string | number; color?: string }[];
}

export const ChartTip = ({ active, label, payload }: ITipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={cn(
        "ui-glass-overlay rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 text-xs shadow-lg dark:border-th-high/50 dark:bg-th-raised/95",
        TEXT,
      )}
    >
      {label !== undefined && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((item) => (
        <p key={item.name} className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm" style={{ background: item.color }} />
          <span className={MUTED}>{item.name}</span>
          <span className="ml-auto font-semibold tabular-nums">{formatHours(Number(item.value))}</span>
        </p>
      ))}
    </div>
  );
};

export const ChartLegend = ({ items }: { items: { code: string; text: string }[] }) => (
  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
    {items.map(({ code, text }, index) => (
      <li key={code} className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm" style={{ background: getVizColor(index) }} />
        <span className={cn("font-medium", TEXT)}>{code}</span>
        <span className={cn("tabular-nums", MUTED)}>{text}</span>
      </li>
    ))}
  </ul>
);
