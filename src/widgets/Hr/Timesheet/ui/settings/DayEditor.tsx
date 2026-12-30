import { useState } from "react";
import { Button, Input } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { cn } from "@shared/lib";
import { FieldError, FormDialog } from "../../../Form";
import {
  CALENDAR_DAY_KINDS,
  CALENDAR_KIND_META,
  type IWorkCalendar,
  type TCalendarDayKind,
} from "../../calendar";
import { showNotReady } from "../../lib";
import { isHoursInput } from "../../marks";
import { HOVER, LINE, MUTED, TEXT } from "../common/classes";
import { formatDay } from "./dayStates";

type TChoice = TCalendarDayKind | "regular";

interface IProps {
  day: string;
  calendar: IWorkCalendar;
  onClose: () => void;
}

const CHOICES: { id: TChoice; label: string; hint: string }[] = [
  ...CALENDAR_DAY_KINDS.map((id) => ({ id, ...CALENDAR_KIND_META[id] })),
  {
    id: "regular",
    label: "Обычный день",
    hint: "По графику рабочей недели, без особой отметки",
  },
];
const DIALOG_WIDTH = 448;
const MAX_TITLE_LENGTH = 120;

export const DayEditor = ({ day, calendar, onClose }: IProps) => {
  const current = calendar.days.get(day);
  const [kind, setKind] = useState<TChoice>(current?.kind ?? "holiday");
  const [title, setTitle] = useState(current?.title ?? "");
  const [hours, setHours] = useState(
    String(current?.hours ?? Math.max(0.5, calendar.workdayHours - 1)),
  );
  const mark = hours.replace(",", ".");
  const isHoursValid = kind !== "short" || isHoursInput(mark);

  return (
    <FormDialog
      width={DIALOG_WIDTH}
      title={formatDay(day)}
      description="Выберите, каким этот день считается в табеле."
      onClose={onClose}
    >
      <div className={cn("grid gap-4", TEXT)}>
        <div role="radiogroup" aria-label="Вид дня" className="grid gap-1.5">
          {CHOICES.map((choice) => (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={kind === choice.id}
              onClick={() => setKind(choice.id)}
              className={cn(
                "rounded-xl border px-3 py-2 text-left transition-colors",
                kind === choice.id
                  ? "border-th-accent-600 bg-th-accent-500/10"
                  : cn(LINE, HOVER),
              )}
            >
              <span className="block text-sm font-medium">{choice.label}</span>
              <span className={cn("block text-xs", MUTED)}>{choice.hint}</span>
            </button>
          ))}
        </div>
        {kind !== "regular" && (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
            <div>
              <p className="mb-1.5 text-sm font-medium">Название</p>
              <Input
                className="h-9"
                aria-label="Название"
                placeholder="Например, Новый год"
                maxLength={MAX_TITLE_LENGTH}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            {kind === "short" && (
              <div>
                <p className="mb-1.5 text-sm font-medium">Часов</p>
                <div className="relative">
                  <Input
                    className="h-9"
                    inputMode="decimal"
                    aria-label="Часов"
                    status={isHoursValid ? undefined : "error"}
                    value={hours}
                    onChange={(event) => setHours(event.target.value)}
                  />
                  {!isHoursValid && <FieldError className="right-3" message="> 0 и ≤ 24" />}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{COMMON_TEXTS.cancel}</Button>
          <Button
            type="primary"
            disabled={!isHoursValid}
            onClick={() => showNotReady("Календарь табеля")}
          >
            {COMMON_TEXTS.save}
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};
