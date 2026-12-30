import { BookOpen, BriefcaseBusiness, Copy, Mail, User, type LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { copyText, NoBackendNote } from "../../../common";
import { copyLogin, type IEmployee } from "../../../Employees/model";
import { buildInfoSections, type IInfoField } from "../../../EmployeePage/infoFields";

type TDetailField = Omit<IInfoField, "icon">;

interface IDetailSection {
  title: string;
  icon: LucideIcon;
  fields: TDetailField[];
}

const EMPTY_VALUE = "—";

const buildSections = (employee: IEmployee): IDetailSection[] => {
  const [personal, work] = buildInfoSections(employee);
  const workFields = work?.fields ?? [];
  // Подпись копирования в общем списке полей есть только у почты, телефонов и логина.
  const isContact = ({ copyLabel }: IInfoField) => Boolean(copyLabel);
  return [
    { title: "Персональные данные", icon: User, fields: personal?.fields ?? [] },
    {
      title: "Работа",
      icon: BriefcaseBusiness,
      fields: workFields.filter((field) => !isContact(field)),
    },
    { title: "Контакты", icon: Mail, fields: workFields.filter(isContact) },
    {
      title: "Биография",
      icon: BookOpen,
      fields: [{ label: "О сотруднике", value: employee.raw.bio ?? "" }],
    },
  ];
};

const DetailField = ({ field }: { field: TDetailField }) => {
  const { label, value, isMissingInApi, isLogin, isAccent } = field;
  const copyLabel = field.copyLabel ?? `Копировать: ${label}`;
  return (
    <div className="flex min-w-0 items-start gap-2">
      <div className="min-w-0 flex-1">
        <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {label}
          {isMissingInApi && <NoBackendNote isCompact />}
        </dt>
        <dd
          className={cn(
            "mt-0.5 whitespace-pre-line wrap-anywhere text-[13px] font-medium leading-5",
            isAccent
              ? "text-th-accent-700 dark:text-th-accent-300"
              : "text-slate-800 dark:text-slate-100",
          )}
        >
          {value || EMPTY_VALUE}
        </dd>
      </div>
      {value && value !== EMPTY_VALUE && (
        <Tooltip title={copyLabel}>
          <button
            type="button"
            onClick={() => (isLogin ? copyLogin(value) : copyText(value))}
            aria-label={copyLabel}
            className="mt-3 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-slate-500 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-th-accent-400"
          >
            <Copy size={14} />
          </button>
        </Tooltip>
      )}
    </div>
  );
};

/** Расширенные сведения о сотруднике в шапке личного дела. */
export const EmployeeDetails = ({ employee }: { employee: IEmployee }) => (
  <div className="grid gap-3 border-t border-zinc-200 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4 dark:border-th-high/60">
    {buildSections(employee).map(({ title, icon: Icon, fields }) => (
      <section key={title} className="min-w-0 rounded-2xl bg-slate-500/5 p-4 dark:bg-th-high/40">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Icon
            size={17}
            className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
            aria-hidden
          />
          {title}
        </h3>
        <dl className="space-y-2.5">
          {fields.map((field) => (
            <DetailField key={field.label} field={field} />
          ))}
        </dl>
      </section>
    ))}
  </div>
);
