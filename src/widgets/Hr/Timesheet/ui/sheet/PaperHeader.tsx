import { ShieldCheck } from "lucide-react";
import { cn } from "@shared/lib";
import { daysInMonth, pad } from "../../calendar";
import type { ISignature, ITimesheet } from "../../model";
import { INK, LINE, MUTED, TEXT } from "../common/classes";

interface IProps {
  sheet: ITimesheet;
  organization: string;
  /** Последний шаг маршрута — утверждающая подпись. */
  approval?: ISignature;
}

export const PaperHeader = ({ sheet, organization, approval }: IProps) => {
  const period = `${pad(sheet.month)}.${sheet.year}`;

  return (
    <header className="grid gap-5 px-6 pb-6 pt-7 lg:grid-cols-[1fr_minmax(0,2fr)_1fr] lg:items-start">
      <div className="hidden lg:block" />
      <div className="text-center">
        <p className={cn("text-lg font-bold uppercase tracking-wide", INK)}>{organization}</p>
        <p className={cn("mt-2 text-xs uppercase tracking-wider", MUTED)}>
          Табель учёта рабочего времени сотрудников
        </p>
        <p className={cn("mt-1 text-sm font-semibold", TEXT)}>{sheet.title}</p>
        <p className={cn("mt-2 text-sm font-medium tabular-nums", INK)}>
          01.{period} — {pad(daysInMonth(sheet.year, sheet.month))}.{period}
        </p>
      </div>
      <div
        className={cn(
          "justify-self-center rounded-2xl border bg-zinc-500/5 p-4 lg:w-full lg:max-w-72 lg:justify-self-end",
          LINE,
          TEXT,
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">“Утверждаю”</p>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              approval?.signedAt
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                : cn("bg-zinc-500/10", MUTED),
            )}
          >
            {approval?.signedAt && <ShieldCheck className="size-3" />}
            {approval?.signedAt ? "Подписано" : "Ожидает"}
          </span>
        </div>
        <p className={cn("mt-2 text-sm", MUTED)}>{approval?.roleTitle ?? "Руководитель"}</p>
        <p className="mt-4 flex items-end gap-3 border-b border-th-accent-600/40 pb-1 text-sm">
          <span className={cn("w-12 border-b", LINE)} />
          <span className={cn("ml-auto font-semibold", INK)}>
            {approval?.signerName || "\u00A0"}
          </span>
        </p>
      </div>
    </header>
  );
};
