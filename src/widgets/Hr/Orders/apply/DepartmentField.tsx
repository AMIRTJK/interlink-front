import type { IDepartmentShort } from "@entities/hr";
import { HrSelect } from "../../common";
import type { useDepartments } from "./useDepartments";

interface IProps {
  /** Подразделения, в которых сотрудник числится сейчас. */
  current: IDepartmentShort[];
  options: IDepartmentShort[];
  replaced: IDepartmentShort | undefined;
  value: IDepartmentShort | undefined;
  hasOrganization: boolean;
  request: ReturnType<typeof useDepartments>;
  onReplacedChange: (id: string) => void;
  onChange: (id: string) => void;
}

const NOT_CHOSEN = { value: "", label: "Не выбрано" };
const HINT_CLASS = "text-xs leading-5 text-slate-600 dark:text-slate-300";

const toOption = ({ id, name }: IDepartmentShort) => ({ value: String(id), label: name });

export const DepartmentField = ({
  current,
  options,
  replaced,
  value,
  hasOrganization,
  request,
  onReplacedChange,
  onChange,
}: IProps) => (
  <div className="space-y-3">
    {current.length > 1 && replaced && (
      <HrSelect
        label="Какое подразделение меняется"
        value={String(replaced.id)}
        options={current.map(toOption)}
        onChange={onReplacedChange}
      />
    )}
    <HrSelect
      label="Новое подразделение"
      value={value ? String(value.id) : ""}
      options={value ? options.map(toOption) : [NOT_CHOSEN, ...options.map(toOption)]}
      onChange={onChange}
      disabled={request.isLoading || request.isError || !hasOrganization}
    />
    {request.isLoading && <p className={HINT_CLASS}>Загружаем подразделения…</p>}
    {!hasOrganization && (
      <p className={HINT_CLASS}>
        У сотрудника не указана организация, поэтому подразделение выбрать нельзя.
      </p>
    )}
    {request.isError && (
      <p role="alert" className="text-xs leading-5 text-rose-700 dark:text-rose-300">
        Не удалось загрузить подразделения.{" "}
        <button
          type="button"
          onClick={() => void request.refetch()}
          className="cursor-pointer rounded-sm font-semibold underline underline-offset-2 outline-th-accent-500 focus-visible:outline-2"
        >
          Повторить
        </button>
      </p>
    )}
  </div>
);
