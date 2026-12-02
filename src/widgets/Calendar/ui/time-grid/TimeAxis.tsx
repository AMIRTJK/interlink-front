import { memo } from "react";

const HOUR_LABELS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);

export const TimeAxis = memo(() => (
  <div className="time-grid__axis" aria-hidden>
    {HOUR_LABELS.map((label) => (
      <div
        key={label}
        className="time-grid__hour pr-2! text-right! text-xs! font-medium! tabular-nums! text-slate-500! dark:text-slate-400!"
      >
        <span className="block! -translate-y-2!">{label}</span>
      </div>
    ))}
  </div>
));
