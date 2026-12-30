import { Check, LockKeyhole } from "lucide-react";
import { cn } from "@shared/lib";
import { showNotReady, type TPeriod } from "../../lib";
import { NO_API_LABEL, type TPeriodState } from "../../model";
import { MUTED, SURFACE, TEXT } from "../common/classes";

const STAGES: { state: TPeriodState; title: string; text: string }[] = [
  {
    state: "collecting",
    title: "Подразделения",
    text: "Табельщики заполняют, руководители подписывают",
  },
  { state: "ready", title: "Сведение", text: "Все табели собраны в сводный" },
  { state: "approval", title: "Утверждение", text: "Кадры и руководитель подписывают" },
  { state: "closed", title: "Месяц закрыт", text: "Только просмотр и выгрузка" },
];

const StageMark = ({ index, current }: { index: number; current: number }) => {
  if (index < current) return <Check className="size-4" />;
  if (index === current && index === STAGES.length - 1) return <LockKeyhole className="size-4" />;
  return index + 1;
};

export const PeriodStages = ({ period }: { period: TPeriod }) => {
  const current = STAGES.findIndex((item) => item.state === period.state);

  return (
    <section aria-label="Маршрут месяца" className={cn(SURFACE, "rounded-2xl px-6 py-5")}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className={cn("text-base font-semibold", TEXT)}>Состояние месяца</h2>
        <p className={cn("text-sm", MUTED)}>
          Подписано подразделениями{" "}
          <span className={cn("ml-2 font-semibold", TEXT)}>
            {period.state ? `${period.approved} из ${period.total}` : NO_API_LABEL}
          </span>
        </p>
      </div>
      <ol aria-label="Этапы месяца" className="grid gap-5 sm:grid-cols-4">
        {STAGES.map((item, index) => (
          <li
            key={item.state}
            aria-current={index === current ? "step" : undefined}
            data-complete={index < current}
            className="ts-flow-step flex items-start gap-3"
          >
            <span className="ts-flow-dot grid size-9 shrink-0 place-items-center rounded-xl text-sm font-semibold">
              <StageMark index={index} current={current} />
            </span>
            <button
              type="button"
              disabled={!!period.state}
              onClick={() => showNotReady(`Этап «${item.title}»`)}
              className="min-w-0 rounded-md pr-3 text-left"
            >
              <span className={cn("ts-flow-title block pt-1.5 text-sm font-semibold", TEXT)}>
                {item.title}
              </span>
              <span className={cn("mt-1 block text-xs leading-relaxed", MUTED)}>{item.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
};
