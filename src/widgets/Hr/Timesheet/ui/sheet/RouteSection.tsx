import { Check, ShieldCheck, UsersRound } from "lucide-react";
import { cn } from "@shared/lib";
import type { TPeriod } from "../../lib";
import { NO_API_LABEL, type ISheetEvent, type ISignature, type ITimesheet } from "../../model";
import { INK, LINE, MUTED, TEXT } from "../common/classes";
import { ProgressBar } from "../common/ProgressBar";
import { SignActions } from "./SignActions";

interface IProps {
  period: TPeriod;
  sheet: ITimesheet;
  isMerged: boolean;
  signatures: ISignature[];
  events: ISheetEvent[];
}

export const RouteSection = ({ period, sheet, isMerged, signatures, events }: IProps) => {
  const signed = signatures.filter((step) => step.signedAt).length;
  const isComplete = signatures.length > 0 && signed === signatures.length;

  return (
    <section
      aria-label="Подтверждение документа"
      className={cn(
        "m-6 overflow-hidden rounded-3xl border bg-linear-to-br from-transparent to-zinc-500/10",
        LINE,
        TEXT,
      )}
    >
      <div className="grid gap-4 p-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
        <div>
          <p
            className={cn(
              "flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]",
              INK,
            )}
          >
            <ShieldCheck className="size-4" />
            Маршрут завершения
          </p>
          <h2 className={cn("mt-2 text-xl font-bold", INK)}>Подтверждение документа</h2>
          <p className="mt-1 text-sm font-medium">
            {isMerged
              ? "Сводный табель отправляется после подписания всех табелей подразделений."
              : "Составитель отправляет табель. Итоговое утверждение доступно после всех подписей."}
          </p>
        </div>
        <div>
          <p className={cn("text-right text-sm font-bold", INK)}>
            {sheet.status ? `Подписано ${signed} из ${signatures.length}` : `Подписи: ${NO_API_LABEL}`}
          </p>
          <ProgressBar value={signed} total={signatures.length} label="Подписи" className="mt-2" />
          <p className="mt-2 text-right text-xs font-medium">
            {isComplete ? "Подписи собраны" : "Ожидаются подписи"}
          </p>
        </div>
      </div>
      <div className={cn("border-t p-6", LINE)}>
        <p className="flex items-start gap-2 rounded-2xl bg-th-accent-500/10 px-4 py-3 text-xs leading-5 text-th-accent-700 dark:text-th-accent-300">
          <UsersRound className="mt-0.5 size-4 shrink-0" />
          <span>
            <b>Сотрудники в строках табеля не подписывают документ.</b> Подпись — это отметка в журнале
            с именем и датой; её ставят только участники маршрута ниже.
          </span>
        </p>
        {signatures.length === 0 && (
          <p className={cn("mt-4 text-sm", MUTED)}>
            Участники маршрута и подписи: {NO_API_LABEL}.
          </p>
        )}
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {signatures.map((step) => (
            <li
              key={step.id}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4",
                step.signedAt
                  ? "border-emerald-300 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-900/20"
                  : cn("bg-zinc-500/5", LINE),
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                  step.signedAt ? "bg-emerald-600 text-white" : cn("bg-zinc-500/10", MUTED),
                )}
              >
                {step.signedAt ? <Check className="size-4" /> : step.stepNo}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{step.roleTitle}</span>
                <span className={cn("block text-sm", MUTED)}>
                  {step.signedAt
                    ? `${step.signerName} · ${new Date(step.signedAt).toLocaleDateString("ru-RU")}`
                    : "Ожидает подписи"}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <div data-print-hide>
          <SignActions
            period={period}
            sheet={sheet}
            signatures={signatures}
            unitsLeft={isMerged && sheet.status ? period.total - period.approved : 0}
          />
        </div>
        {events.length > 0 && (
          <details className="mt-5 text-sm" data-print-hide>
            <summary className={cn("cursor-pointer font-medium", MUTED)}>История табеля</summary>
            <ul className="mt-3 grid gap-2">
              {events.map((event) => (
                <li key={event.id} className={cn("flex flex-wrap gap-x-3 text-xs", MUTED)}>
                  <span className="tabular-nums">
                    {new Date(event.createdAt).toLocaleString("ru-RU")}
                  </span>
                  <span className={cn("font-medium", TEXT)}>{event.title}</span>
                  {event.note && <span>{event.note}</span>}
                  {event.actor && <span>{event.actor}</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
};
