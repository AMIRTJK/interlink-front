import { useState } from "react";
import { Button, Checkbox, InputNumber } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { cn, toast } from "@shared/lib";
import { FieldError, FormDialog, FormSelect } from "../../../Form";
import { useTimesheetData } from "../../api/useTimesheetData";
import { dateKey, daysInMonth, type IWorkCalendar } from "../../calendar";
import { buildBulkMarks, type TBulkMode } from "../../lib";
import { buildChangedEntries, isHoursInput, isValidMark } from "../../marks";
import type { ITimesheet, ITimesheetRow, IUserEntry } from "../../model";
import { LINE, MUTED, TEXT } from "../common/classes";
import { BulkMarkField } from "./BulkMarkField";

interface IProps {
  sheet: ITimesheet;
  rows: ITimesheetRow[];
  calendar: IWorkCalendar;
  onApply: (entries: IUserEntry[]) => Promise<boolean>;
  onClose: () => void;
}

const DIALOG_WIDTH = 672;
const MODE_OPTIONS: { value: TBulkMode; label: string }[] = [
  { value: "calendar", label: "По календарю: часы в будни, И в выходные" },
  { value: "mark", label: "Одна отметка на выбранные дни" },
  { value: "row", label: "Копировать строку сотрудника" },
  { value: "previous", label: "Копировать прошлый месяц подразделения" },
];

export const BulkFillModal = ({ sheet, rows, calendar, ...props }: IProps) => {
  const max = daysInMonth(sheet.year, sheet.month);
  const [mode, setMode] = useState<TBulkMode>("calendar");
  const [mark, setMark] = useState("8");
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(max);
  const [isEmptyOnly, setIsEmptyOnly] = useState(true);
  const [selected, setSelected] = useState(() => rows.map((row) => row.id));
  const [isSaving, setIsSaving] = useState(false);

  const previousDate = new Date(sheet.year, sheet.month - 2, 1);
  const previousKey = dateKey(previousDate.getFullYear(), previousDate.getMonth() + 1, 1).slice(0, 7);
  const previous = useTimesheetData(mode === "previous" ? [previousKey] : []);
  const previousRows = previous.rowsByMonth.get(previousKey) ?? [];

  const hasMark = mode === "calendar" || mode === "mark";
  const isMarkValid = mode === "calendar" ? isHoursInput(mark) : isValidMark(mark);
  const isRangeValid = from >= 1 && to <= max && from <= to;
  // Дни вне месяца поле не пропускает: остаётся только перепутанный порядок.
  const rangeError = isRangeValid ? undefined : "Раньше начала";
  const selectedRows = rows.filter((row) => selected.includes(row.id));

  const getSource = (row: ITimesheetRow) =>
    mode === "previous"
      ? previousRows.find((item) => item.employeeId === row.employeeId)
      : rows.find((item) => item.id === sourceId);

  const changes =
    isRangeValid && (!hasMark || isMarkValid)
      ? selectedRows.flatMap((row) => {
          const source = hasMark ? undefined : getSource(row);
          if (!hasMark && !source) return [];
          const { year, month } = sheet;
          const input = { row, source, year, month, from, to, mode, mark, isEmptyOnly, calendar };
          const marks = buildBulkMarks(input);
          const entries = buildChangedEntries(row, marks, year, month, calendar);
          return entries.length > 0 ? [entries] : [];
        })
      : [];
  const cells = changes.flat().length;

  const handleApply = async () => {
    setIsSaving(true);
    const isSaved = await props.onApply(changes.flat());
    setIsSaving(false);
    if (!isSaved) return;
    toast.success("Отметки сохранены");
    props.onClose();
  };

  const getPreviousText = () => {
    if (previous.isLoading) return "Загружаем прошлый месяц…";
    if (previous.isError) return "Не удалось загрузить прошлый месяц.";
    const missing = selectedRows.filter((row) => !getSource(row)).length;
    return `Сопоставляем по сотрудникам, а не по порядку строк. Без совпадения: ${missing}.`;
  };

  return (
    <FormDialog
      width={DIALOG_WIDTH}
      buttonRadius={10}
      title="Массовое заполнение табеля"
      description="Выберите сотрудников и дни. До подтверждения ничего не меняется."
      onClose={props.onClose}
    >
      <div className={cn("grid gap-4", TEXT)}>
        <FormSelect
          className="h-9! w-full"
          aria-label="Способ заполнения"
          value={mode}
          options={MODE_OPTIONS}
          onChange={setMode}
        />
        {hasMark && (
          <BulkMarkField
            isCalendar={mode === "calendar"}
            mark={mark}
            isValid={isMarkValid}
            onChange={setMark}
          />
        )}
        {mode === "row" && (
          <FormSelect
            className="h-9! w-full"
            aria-label="Сотрудник-образец"
            placeholder="Чью строку копировать?"
            value={sourceId}
            options={rows.map((row) => ({ value: row.id, label: row.fullName }))}
            onChange={setSourceId}
          />
        )}
        {mode === "previous" && (
          <p role="status" className="rounded-xl bg-zinc-500/10 p-3 text-sm">
            {getPreviousText()}{" "}
            Копируем отметки по числам месяца, включая отпуска и выходные. Дни, которых не было в
            прошлом месяце, остаются без изменений — проверьте календарь.
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "С числа", value: from, onChange: setFrom },
            { label: "По число", value: to, onChange: setTo, error: rangeError },
          ].map(({ label, value, onChange, error }) => (
            <div key={label} className="grid gap-1 text-sm">
              {label}
              <div className="relative">
                <InputNumber
                  className="w-full!"
                  aria-label={label}
                  status={error ? "error" : undefined}
                  min={1}
                  max={max}
                  precision={0}
                  value={value}
                  onChange={(day) => onChange(day ?? 1)}
                />
                {error && <FieldError message={error} />}
              </div>
            </div>
          ))}
        </div>
        <Checkbox checked={isEmptyOnly} onChange={(event) => setIsEmptyOnly(event.target.checked)}>
          Только пустые ячейки — сохранить текущие отметки
        </Checkbox>
        <fieldset className={cn("rounded-2xl border p-3", LINE)}>
          <legend className="px-1 text-sm font-semibold">Сотрудники</legend>
          <Checkbox
            className="mb-2!"
            disabled={rows.length === 0}
            checked={rows.length > 0 && selected.length === rows.length}
            onChange={(event) =>
              setSelected(event.target.checked ? rows.map((row) => row.id) : [])
            }
          >
            Все сотрудники
          </Checkbox>
          <Checkbox.Group
            className="grid! max-h-44 gap-2 overflow-y-auto"
            value={selected}
            onChange={setSelected}
            options={rows.map((row) => ({
              value: row.id,
              label: (
                <>
                  {row.fullName}
                  <span className={cn("ml-2 text-xs", MUTED)}>{row.position}</span>
                </>
              ),
            }))}
          />
          {rows.length === 0 && (
            <p className={cn("text-sm", MUTED)}>В этом табеле пока нет сотрудников.</p>
          )}
        </fieldset>
        <div role="status" className="rounded-2xl bg-th-accent-500/5 p-4 text-sm">
          <p className="font-semibold">
            Предпросмотр: {changes.length} сотрудников · {cells} ячеек
          </p>
          <p className={cn("mt-1", MUTED)}>
            {isEmptyOnly
              ? "Уже заполненные дни не изменятся."
              : "Текущие отметки в выбранных днях будут заменены."}{" "}
            {changes.length === 0 && "Нет изменений для сохранения."}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="text" onClick={props.onClose}>
            {COMMON_TEXTS.cancel}
          </Button>
          <Button
            type="primary"
            loading={isSaving}
            disabled={changes.length === 0}
            onClick={handleApply}
          >
            Применить заполнение
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};
