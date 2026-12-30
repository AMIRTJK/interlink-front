import { Shield, ShieldCheck } from "lucide-react";
import { formatDay } from "../../../EmployeePage/documentModel";
import { formatOrderNumber } from "../../lib";
import type { IOrderItem } from "../../model";
import type { IOrderRecord } from "../../server/model";

interface IProps {
  item: IOrderItem;
  record: IOrderRecord;
}

/** Нормализация ответа ставит прочерк вместо пустого значения. */
const toFact = (value: string) => (value === "—" ? "" : value);

const getFacts = (item: IOrderItem, record: IOrderRecord) =>
  [
    { label: "Номер", value: formatOrderNumber(item.number) },
    { label: "Вид", value: item.typeName },
    { label: "Дата приказа", value: item.date && formatDay(item.date) },
    { label: "Сотрудник", value: toFact(item.employeeName) },
    { label: "Должность", value: item.position },
    { label: "Подразделение", value: toFact(item.department) },
    { label: "Исполнитель", value: toFact(record.executorName) },
    { label: "Должность исполнителя", value: toFact(record.executorPosition) },
  ].filter(({ value }) => value);

export const ServerOrderFacts = ({ item, record }: IProps) => {
  const signatures = [
    { label: "Министр финансов", name: record.ministerName, isSigned: record.ministerSigned },
    { label: "Исполнитель", name: toFact(record.executorName), isSigned: record.executorSigned },
  ];
  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Сведения</h2>
        <dl className="mt-3 space-y-3">
          {getFacts(item, record).map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className="wrap-anywhere text-[13px] font-medium text-slate-800 dark:text-slate-100">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Подписи</h2>
        <ul className="mt-3 space-y-3">
          {signatures.map(({ label, name, isSigned }) => {
            const Icon = isSigned ? ShieldCheck : Shield;
            return (
              <li key={label} className="flex gap-2.5">
                <Icon
                  size={16}
                  className={
                    isSigned
                      ? "mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      : "mt-0.5 shrink-0 text-slate-400"
                  }
                  aria-hidden
                />
                <div className="min-w-0 text-xs leading-5 text-slate-600 dark:text-slate-300">
                  <p>
                    {label}: {isSigned ? "подписано" : "не подписано"}
                  </p>
                  {name && (
                    <p className="wrap-anywhere font-medium text-slate-800 dark:text-slate-100">
                      {name}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
