import { cn } from "@shared/lib";
import { CARD_CLASS, HINT_CLASS } from "../common";
import { buildSampleNumber } from "./lib";

interface IProps {
  /** `null` — формат заполнен с ошибкой, образца нет. */
  documentFormat: string | null;
  orderFormat: string | null;
  steps: string[];
}

const Sample = ({ label, format, size }: { label: string; format: string | null; size: string }) => (
  <div>
    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-600 dark:text-slate-300">
      {label}
    </p>
    <p
      className={cn(
        "wrap-anywhere font-semibold leading-snug text-th-accent-600 dark:text-th-accent-400",
        size,
      )}
    >
      {format === null ? "—" : buildSampleNumber(format)}
    </p>
  </div>
);

export const RulesPreview = ({ documentFormat, orderFormat, steps }: IProps) => (
  <div className="min-w-0 space-y-4">
    <section aria-label="Образцы номеров" className={cn(CARD_CLASS, "space-y-3 p-4 sm:p-5")}>
      <Sample label="Образец номера документа" format={documentFormat} size="text-[26px]" />
      <Sample label="Образец номера приказа" format={orderFormat} size="text-lg" />
      <p className={HINT_CLASS}>
        Нумерация и согласование пока не применяются к документам и приказам: здесь только
        подготовка правил.
      </p>
    </section>
    <section aria-label="Маршрут согласования" className={cn(CARD_CLASS, "p-4 sm:p-5")}>
      <h3 className="mb-2.5 text-[15px] font-semibold">Маршрут согласования</h3>
      {steps.length > 0 ? (
        <ol className="space-y-2">
          {steps.map((step, index) => (
            // Этапы — простой текст без id, а одинаковые строки допустимы.
            <li key={`${index}-${step}`} className="flex items-start gap-2.5 text-[13px]">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-th-accent-100/70 text-xs font-semibold text-th-accent-700 dark:bg-th-accent-950/50 dark:text-th-accent-400">
                {index + 1}
              </span>
              <span className="min-w-0 wrap-anywhere pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={HINT_CLASS}>
          Добавьте этапы, например: кадровик → руководитель → директор.
        </p>
      )}
    </section>
  </div>
);
