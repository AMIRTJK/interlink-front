import { Checkbox } from "antd";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { cn } from "@shared/lib";
import type { ITimesheetRow } from "../../model";
import type { IUnitOption } from "../../unitSelection";
import { HOVER, LINE, MUTED } from "../common/classes";

interface IProps {
  options: IUnitOption[];
  selected: readonly string[];
  uncovered: ITimesheetRow[];
  isLoading: boolean;
  isError: boolean;
  onToggle: (option: IUnitOption) => void;
}

const DEPTH_INDENT = 20;
const UNCOVERED_SHOWN = 5;

export const UnitPicker = ({
  options,
  selected,
  uncovered,
  isLoading,
  isError,
  onToggle,
}: IProps) => {
  const renderOptions = () => {
    if (isLoading) {
      return (
        <p role="status" className={cn("flex items-center gap-2 text-sm", MUTED)}>
          <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
          Загружаем структуру…
        </p>
      );
    }
    if (isError) {
      return (
        <p role="alert" className={cn("text-sm", MUTED)}>
          Не удалось загрузить структуру организации.
        </p>
      );
    }
    if (options.length === 0) {
      return (
        <p className={cn("text-sm", MUTED)}>
          В структуре нет подразделений с сотрудниками. Добавьте их в «Штатном расписании» или
          выберите один общий табель.
        </p>
      );
    }
    return (
      <ul className="grid max-h-64 gap-1 overflow-y-auto">
        {options.map((option) => (
          <li key={option.id} style={{ paddingLeft: option.depth * DEPTH_INDENT }}>
            <Checkbox
              checked={selected.includes(option.id)}
              onChange={() => onToggle(option)}
              className={cn(
                "flex! w-full items-center! rounded-xl px-2! py-1.5! [&_.ant-checkbox-label]:min-w-0 [&_.ant-checkbox-label]:flex-1 [&_.ant-checkbox-label]:pl-3! [&_.ant-checkbox-label]:pr-0!",
                HOVER,
              )}
            >
              <span className="flex items-center gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate">{option.name}</span>
                <span className={cn("shrink-0 text-xs", MUTED)}>{option.staff} сотр.</span>
              </span>
            </Checkbox>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <fieldset className={cn("min-w-0 rounded-2xl border p-4", LINE)}>
      <legend className="px-1 text-sm font-semibold">Кто готовит свой табель</legend>
      {renderOptions()}
      {uncovered.length > 0 && !isLoading && !isError && (
        <p className="mt-3 flex gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-700 dark:text-amber-400">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            Не попадут ни в один табель ({uncovered.length}):{" "}
            {uncovered
              .slice(0, UNCOVERED_SHOWN)
              .map((row) => row.fullName)
              .join(", ")}
            {uncovered.length > UNCOVERED_SHOWN ? " и другие" : ""}. Их отдел не входит в выбранные
            подразделения.
          </span>
        </p>
      )}
    </fieldset>
  );
};
