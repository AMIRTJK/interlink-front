import { useState } from "react";
import { Eraser, PenLine } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { getMarkTone, showNotReady } from "../../lib";
import { isHoursInput } from "../../marks";
import { HOUR_PRESETS, MARK_CODES, NO_API_LABEL } from "../../model";
import { HOVER, LINE, MUTED, TEXT } from "../common/classes";

interface IProps {
  brush: string | null;
  isSaving: boolean;
  onBrushChange: (brush: string | null) => void;
}

const BRUSHES = [
  { code: HOUR_PRESETS[0], label: "8 часов", hasApi: true },
  { code: HOUR_PRESETS[1], label: "7 часов", hasApi: true },
  { code: HOUR_PRESETS[2], label: "4 часа", hasApi: true },
  ...MARK_CODES.map(({ code, label, status }) => ({ code, label, hasApi: status !== null })),
];
const ACTIVE = "border-th-accent-600 ring-2 ring-th-accent-600 dark:border-th-accent-400 dark:ring-th-accent-400";

export const MarkToolbar = ({ brush, isSaving, onBrushChange }: IProps) => {
  const [hours, setHours] = useState("");
  const toggle = (code: string) => onBrushChange(brush === code ? null : code);

  return (
    <div
      data-print-hide
      role="toolbar"
      aria-label="Отметка для заполнения"
      className="ui-glass-overlay sticky top-32 z-10 mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white/95 p-2.5 shadow-sm lg:top-20 dark:border-th-high/50 dark:bg-th-raised/95"
    >
      <span className={cn("mr-1 flex items-center gap-1.5 pl-1 text-xs font-medium", MUTED)}>
        <PenLine className="size-3.5" />
        Выберите отметку и нажимайте на дни; без отметки откроется день
      </span>
      {BRUSHES.map(({ code, label, hasApi }) => (
        <Tooltip key={code} title={hasApi ? label : `${label} — ${NO_API_LABEL}`}>
          <button
            type="button"
            aria-label={`Отметка ${code}: ${label}`}
            aria-pressed={brush === code}
            onClick={() => (hasApi ? toggle(code) : showNotReady(`Отметка ${code}`))}
            className={cn(
              "h-8 min-w-9 rounded-lg border px-2 text-xs font-semibold transition-colors",
              !hasApi && "border-dashed opacity-60",
              TEXT,
              getMarkTone(code),
              brush === code ? ACTIVE : cn(LINE, "hover:border-th-accent-500/50"),
            )}
          >
            {code}
          </button>
        </Tooltip>
      ))}
      <input
        aria-label="Другое число часов"
        inputMode="decimal"
        placeholder="ч"
        value={hours}
        onChange={(event) => {
          const value = event.target.value.replace(",", ".").trim();
          setHours(value);
          if (isHoursInput(value)) onBrushChange(value);
        }}
        className={cn(
          "h-8 w-14 rounded-lg border bg-transparent text-center text-xs outline-none focus:border-th-accent-500",
          TEXT,
          LINE,
          hours && brush === hours && ACTIVE,
        )}
      />
      <Tooltip title={`Очистить день — ${NO_API_LABEL}`}>
        <button
          type="button"
          aria-label="Очистить день"
          onClick={() => showNotReady("Очистка дня")}
          className={cn(
            "grid size-8 place-items-center rounded-lg border border-dashed opacity-60",
            TEXT,
            LINE,
            HOVER,
          )}
        >
          <Eraser className="size-4" />
        </button>
      </Tooltip>
      <span role="status" className={cn("ml-auto pr-1 text-xs", MUTED)}>
        {isSaving ? "Сохраняем…" : "Отметки сохраняются сразу"}
      </span>
    </div>
  );
};
