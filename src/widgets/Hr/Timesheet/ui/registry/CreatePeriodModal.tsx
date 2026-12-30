import { useState } from "react";
import { Button } from "antd";
import { Building2, Layers } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import { cn } from "@shared/lib";
import { FormDialog, FormSelect } from "../../../Form";
import { useStructure } from "../../api/useStructure";
import { useTimesheetData } from "../../api/useTimesheetData";
import { dateKey } from "../../calendar";
import { showNotReady } from "../../lib";
import { MONTH_NAMES, type TSheetMode } from "../../model";
import { getDefaultUnits, getUncoveredRows, getUnitOptions, toggleUnit } from "../../unitSelection";
import { HOVER, LINE, MUTED, TEXT } from "../common/classes";
import { UnitPicker } from "./UnitPicker";

const MODES = [
  {
    id: "units",
    icon: Layers,
    title: "По подразделениям",
    text: "Табельщик каждого подразделения ведёт свой табель, руководитель его подписывает. Все табели сводятся в общий.",
  },
  {
    id: "single",
    icon: Building2,
    title: "Один общий табель",
    text: "Руководитель кадрового управления ведёт один табель на всю организацию.",
  },
] as const;

const MONTH_OPTIONS = MONTH_NAMES.map((name, index) => ({ value: index + 1, label: name }));
const YEARS_AROUND = [-1, 0, 1, 2];
const DIALOG_WIDTH = 672;
const LABEL = "mb-1.5 text-sm font-medium";

export const CreatePeriodModal = ({ onClose }: { onClose: () => void }) => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [mode, setMode] = useState<TSheetMode>("units");
  const [chosen, setChosen] = useState<string[] | null>(null);

  // Состав подразделений берём из текущего месяца: в будущих сотрудников ещё может не быть.
  const currentMonth = dateKey(now.getFullYear(), now.getMonth() + 1, 1).slice(0, 7);
  const people = useTimesheetData([currentMonth]);
  const structure = useStructure(people.organization);
  const rows = people.rowsByMonth.get(currentMonth) ?? [];
  const options = getUnitOptions(structure.departments, rows);
  const selected = chosen ?? getDefaultUnits(options);
  const isLoading = structure.isLoading || people.isLoading;
  const isError = structure.isError || people.isError;

  return (
    <FormDialog
      width={DIALOG_WIDTH}
      buttonRadius={10}
      title="Новый табель"
      description="Выберите месяц и то, как табель готовится: каждым подразделением отдельно или одним общим табелем."
      onClose={onClose}
    >
      <div className={cn("grid gap-4", TEXT)}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className={LABEL}>Месяц</p>
            <FormSelect
              className="h-9! w-full"
              aria-label="Месяц"
              value={month}
              options={MONTH_OPTIONS}
              onChange={setMonth}
            />
          </div>
          <div>
            <p className={LABEL}>Год</p>
            <FormSelect
              className="h-9! w-full"
              aria-label="Год"
              value={year}
              options={YEARS_AROUND.map((offset) => {
                const value = now.getFullYear() + offset;
                return { value, label: value };
              })}
              onChange={setYear}
            />
          </div>
        </div>
        <div role="radiogroup" aria-label="Как готовится табель" className="grid gap-3 sm:grid-cols-2">
          {MODES.map(({ id, icon: Icon, title, text }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                "rounded-2xl border p-4 text-left transition-colors",
                HOVER,
                mode === id
                  ? "border-th-accent-600 bg-th-accent-500/5 ring-1 ring-th-accent-600"
                  : LINE,
              )}
            >
              <Icon className="size-5 text-th-accent-600 dark:text-th-accent-400" />
              <span className="mt-2 block text-sm font-semibold">{title}</span>
              <span className={cn("mt-1 block text-xs leading-5", MUTED)}>{text}</span>
            </button>
          ))}
        </div>
        {mode === "units" && (
          <UnitPicker
            options={options}
            selected={selected}
            uncovered={getUncoveredRows(options, rows, selected)}
            isLoading={isLoading}
            isError={isError}
            onToggle={(option) => setChosen(toggleUnit(selected, option))}
          />
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="text" onClick={onClose}>
            {COMMON_TEXTS.cancel}
          </Button>
          <Button
            type="primary"
            disabled={isLoading || (mode === "units" && selected.length === 0)}
            onClick={() => showNotReady("Создание табеля")}
          >
            Создать табель
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};
