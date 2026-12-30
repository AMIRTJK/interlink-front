import { ArrowUpRight, Building2 } from "lucide-react";
import { cn } from "@shared/lib";
import { formatHours } from "../../lib";
import { NO_API_LABEL, type ITimesheet } from "../../model";
import { SheetStatusBadge } from "../common/Badges";
import { HOVER, MUTED, TEXT } from "../common/classes";

export const UNIT_GRID =
  "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_100px_100px_160px_20px]";

interface IProps {
  sheet: ITimesheet;
  onOpen: (sheetId: string) => void;
}

const UnitTitle = ({ title }: { title: string }) => (
  <span className="flex min-w-0 items-center gap-3">
    <span className="ts-unit-icon grid size-10 shrink-0 place-items-center rounded-xl">
      <Building2 className="size-4" />
    </span>
    <span className={cn("min-w-0 text-base font-semibold leading-snug", TEXT)}>{title}</span>
  </span>
);

const Signatures = ({ sheet }: { sheet: ITimesheet }) => (
  <span className={cn("text-xs", MUTED)}>
    Подписи: {sheet.status ? `${sheet.stepsSigned} из ${sheet.stepsTotal}` : NO_API_LABEL}
  </span>
);

const FOCUS = "focus-visible:outline-2 focus-visible:outline-th-accent-500";

export const UnitTile = ({ sheet, onOpen }: IProps) => (
  <button
    type="button"
    data-sheet-tone={sheet.status ?? "draft"}
    onClick={() => onOpen(sheet.id)}
    className={cn(
      "ts-unit-card block h-full w-full rounded-2xl border border-transparent bg-zinc-500/5 p-5 text-left dark:bg-th-high/40",
      FOCUS,
    )}
  >
    <UnitTitle title={sheet.title} />
    <span className={cn("mt-4 block text-sm", MUTED)}>
      Табельщик: {sheet.compilerName || NO_API_LABEL}
    </span>
    <span className="my-5 grid grid-cols-2 gap-4 text-center">
      {[
        ["Сотрудники", sheet.employees],
        ["Часы за месяц", formatHours(sheet.workedHours)],
      ].map(([label, value]) => (
        <span key={label}>
          <span className={cn("block text-xs", MUTED)}>{label}</span>
          <span className={cn("mt-1 block text-2xl font-semibold tabular-nums", TEXT)}>{value}</span>
        </span>
      ))}
    </span>
    <span className="flex items-center justify-between gap-2">
      <SheetStatusBadge status={sheet.status} />
      <Signatures sheet={sheet} />
    </span>
  </button>
);

export const UnitRow = ({ sheet, onOpen }: IProps) => (
  <button
    type="button"
    data-sheet-tone={sheet.status ?? "draft"}
    onClick={() => onOpen(sheet.id)}
    className={cn(
      "ts-unit-row grid w-full items-center gap-4 rounded-xl px-4 py-4 text-left transition-colors",
      UNIT_GRID,
      HOVER,
      FOCUS,
    )}
  >
    <UnitTitle title={sheet.title} />
    <span className={cn("ts-unit-compiler text-sm", MUTED)}>
      <span className="mr-1 lg:hidden">Табельщик:</span>
      {sheet.compilerName || NO_API_LABEL}
    </span>
    {[
      ["сотрудников", sheet.employees],
      ["часов", formatHours(sheet.workedHours)],
    ].map(([label, value]) => (
      <span key={label} className={cn("text-center text-base font-semibold tabular-nums", TEXT)}>
        {value}
        <span className={cn("ml-2 text-sm font-normal lg:hidden", MUTED)}>{label}</span>
      </span>
    ))}
    <span>
      <SheetStatusBadge status={sheet.status} />
      <span className="mt-1.5 block">
        <Signatures sheet={sheet} />
      </span>
    </span>
    <ArrowUpRight aria-hidden="true" className={cn("size-4", MUTED)} />
  </button>
);
