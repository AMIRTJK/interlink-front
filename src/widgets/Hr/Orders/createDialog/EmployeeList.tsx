import type { ReactNode } from "react";
import { HINT_CLASS, SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import { EmployeeOption } from "./EmployeeOption";
import type { TEmployeePicker } from "./useEmployeePicker";

interface IProps {
  picker: TEmployeePicker;
  isLoading: boolean;
  isError: boolean;
  isDisabled: boolean;
  onRetry: () => void;
}

const SKELETON_ROWS = ["w-3/5", "w-1/2", "w-2/3", "w-2/5"];

const ListMessage = ({ text, children }: { text: string; children?: ReactNode }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2.5 px-4 text-center">
    <p role="status" className={HINT_CLASS}>
      {text}
    </p>
    {children}
  </div>
);

/** Содержимое списка: загрузка, отказ, пусто или порция строк. */
export const EmployeeList = ({ picker, isLoading, isError, isDisabled, onRetry }: IProps) => {
  const { rows, hiddenCount, selectedSet, isLimitReached } = picker;

  if (isLoading) {
    return (
      <div role="status" aria-label="Загружаем сотрудников">
        {SKELETON_ROWS.map((width) => (
          <div key={width} className="flex h-[46px] items-center gap-3 px-2.5">
            <span className="size-[18px] shrink-0 rounded-full bg-slate-500/15" />
            <span className="min-w-0 flex-1 animate-pulse space-y-1.5 motion-reduce:animate-none">
              <span className={`block h-3 rounded bg-slate-500/15 ${width}`} />
              <span className="block h-2.5 w-1/3 rounded bg-slate-500/10" />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ListMessage text="Не удалось загрузить сотрудников. Проверьте связь с сервером.">
        <button type="button" onClick={onRetry} className={SECONDARY_BUTTON_CLASS}>
          Повторить
        </button>
      </ListMessage>
    );
  }

  if (rows.length === 0) {
    return picker.search.trim() ? (
      <ListMessage text="Никого не нашли. Проверьте запрос или введите другое слово." />
    ) : (
      <ListMessage text="Сотрудников пока нет: добавьте их в разделе «Сотрудники»." />
    );
  }

  return (
    <>
      <ul className="space-y-0.5">
        {rows.map((employee) => {
          const isSelected = selectedSet.has(employee.id);
          return (
            <li key={employee.id}>
              <EmployeeOption
                employee={employee}
                isSelected={isSelected}
                isDisabled={isDisabled || (isLimitReached && !isSelected)}
                onToggle={() => picker.toggle(employee.id)}
              />
            </li>
          );
        })}
      </ul>
      {hiddenCount > 0 && (
        <div className="flex justify-center py-2">
          <button type="button" onClick={picker.showMore} className={SECONDARY_BUTTON_CLASS}>
            Показать ещё (осталось {hiddenCount})
          </button>
        </div>
      )}
    </>
  );
};
