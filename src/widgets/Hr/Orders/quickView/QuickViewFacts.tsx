import { formatMoment } from "../../Documents/document/lib";
import { fromLocalOrder } from "../lib";
import type { ILocalOrder } from "../model";

const getApplicationText = ({ status, application }: ILocalOrder) => {
  if (application) return `Применён ${formatMoment(application.at)}, ${application.author}`;
  return status === "signed" ? "Ещё не применён" : "";
};

const getFacts = (order: ILocalOrder) =>
  [
    { label: "Вид", value: order.typeName },
    { label: "Должность", value: order.position },
    { label: "Подразделение", value: order.department },
    { label: "Основание", value: order.basis },
    { label: "Подписал", value: fromLocalOrder(order, null).signedBy || "Не подписан" },
    { label: "Карточка сотрудника", value: getApplicationText(order) },
    {
      label: "Причина отмены",
      value: order.history.findLast(({ status }) => status === "cancelled")?.reason ?? "",
    },
  ].filter(({ value }) => value);

/** Главное о приказе, чтобы не искать это в тексте листа. */
export const QuickViewFacts = ({ order }: { order: ILocalOrder }) => (
  <dl
    aria-label="Сведения о приказе"
    className="ui-glass-soft grid gap-x-6 gap-y-3 rounded-2xl border border-zinc-200 bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-th-high dark:bg-th-raised/80"
  >
    {getFacts(order).map(({ label, value }) => (
      <div key={label} className="min-w-0">
        <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="line-clamp-4 wrap-anywhere text-[13px] font-medium text-slate-800 dark:text-slate-100">
          {value}
        </dd>
      </div>
    ))}
  </dl>
);
