import { useState } from "react";
import { Button, Input, InputNumber, TimePicker } from "antd";
import dayjs from "dayjs";
import { COMMON_TEXTS } from "@shared/config";
import { cn } from "@shared/lib";
import { FormDialog, FormSelect } from "../../../Form";
import { dateKey, getDayNorm, type IWorkCalendar } from "../../calendar";
import { buildEntry } from "../../marks";
import {
  SAVED_MARK_CODES,
  type ITimesheetEntry,
  type ITimesheetRow,
  type IUserEntry,
  type TEntryStatus,
} from "../../model";
import { TEXT } from "../common/classes";

export interface IEntryCell {
  row: ITimesheetRow;
  day: number;
}

interface IProps {
  cell: IEntryCell;
  year: number;
  month: number;
  calendar: IWorkCalendar;
  onClose: () => void;
  onSubmit: (entry: IUserEntry) => void;
}

const DIALOG_WIDTH = 448;
const TIME_FORMAT = "HH:mm";
const MINUTES_IN_HOUR = 60;
const PRESENT = { value: "present" as TEntryStatus, label: "На работе (часы)" };
const STATUS_OPTIONS = [
  PRESENT,
  ...SAVED_MARK_CODES.flatMap(({ code, label, status }) =>
    status ? [{ value: status, label: `${code} — ${label}` }] : [],
  ),
];

// customParseFormat не подключаем: время разбираем через фиксированную дату.
const toTime = (value?: string | null) => (value ? dayjs(`2000-01-01T${value}`) : null);

/** Поля дня, которые есть в API, но не помещаются в ячейку. */
export const EntryModal = ({ cell, year, month, calendar, onClose, onSubmit }: IProps) => {
  const date = dateKey(year, month, cell.day);
  const norm = getDayNorm(calendar, year, month, cell.day);
  const defaultMark = String(norm || calendar.workdayHours);
  const [entry, setEntry] = useState<ITimesheetEntry>(
    () => cell.row.entries.get(date) ?? buildEntry({ date, mark: defaultMark, norm }),
  );
  const update = <TKey extends keyof ITimesheetEntry>(key: TKey, value: ITimesheetEntry[TKey]) =>
    setEntry((current) => ({ ...current, [key]: value }));
  const isWorked =
    entry.status === "present" || entry.status === "remote" || entry.status === "business_trip";

  const handleStatusChange = (status: TEntryStatus) => {
    const mark = SAVED_MARK_CODES.find((item) => item.status === status)?.code ?? defaultMark;
    setEntry(buildEntry({ date, mark, norm, current: entry }));
  };

  const hours = [
    { key: "planned_minutes", label: "По плану, часов", isDisabled: false },
    { key: "worked_minutes", label: "Отработано, часов", isDisabled: !isWorked },
  ] as const;
  const times = [
    { key: "check_in_time", label: "Приход" },
    { key: "check_out_time", label: "Уход" },
  ] as const;

  return (
    <FormDialog
      width={DIALOG_WIDTH}
      title={cell.row.fullName}
      description={new Date(year, month - 1, cell.day).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        weekday: "long",
      })}
      onClose={onClose}
    >
      <div className={cn("grid grid-cols-2 gap-3 text-sm", TEXT)}>
        <div className="col-span-2 grid gap-1">
          Отметка
          <FormSelect
            className="h-9! w-full"
            aria-label="Отметка"
            value={entry.status}
            options={STATUS_OPTIONS}
            onChange={handleStatusChange}
          />
        </div>
        {hours.map(({ key, label, isDisabled }) => (
          <div key={key} className="grid gap-1">
            {label}
            <InputNumber
              className="w-full!"
              aria-label={label}
              min={0}
              max={24}
              step={0.5}
              disabled={isDisabled}
              value={Math.round(((entry[key] ?? 0) / MINUTES_IN_HOUR) * 100) / 100}
              onChange={(value) => update(key, Math.round((value ?? 0) * MINUTES_IN_HOUR))}
            />
          </div>
        ))}
        {times.map(({ key, label }) => (
          <div key={key} className="grid gap-1">
            {label}
            <TimePicker
              format={TIME_FORMAT}
              aria-label={label}
              disabled={!isWorked}
              value={toTime(entry[key])}
              onChange={(time) => update(key, time?.format(TIME_FORMAT) ?? null)}
            />
          </div>
        ))}
        <div className="col-span-2 grid gap-1">
          Заметка
          <Input.TextArea
            rows={2}
            aria-label="Заметка"
            value={entry.note ?? ""}
            onChange={(event) => update("note", event.target.value || null)}
          />
        </div>
        <div className="col-span-2 mt-2 flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{COMMON_TEXTS.cancel}</Button>
          <Button
            type="primary"
            onClick={() => onSubmit({ ...entry, work_date: date, user_id: cell.row.employeeId })}
          >
            {COMMON_TEXTS.save}
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};
