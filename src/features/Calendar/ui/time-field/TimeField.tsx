import { useRef, useState, type MouseEvent } from "react";
import { Form } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Clock, X } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { parseTimeText, type ITimeParts } from "../../lib/timeSegments";
import { TimeSegment } from "./TimeSegment";

interface IProps {
  id?: string;
  label: string;
  /** value и onChange подставляет Form.Item. */
  value?: Dayjs | null;
  onChange?: (value: Dayjs | null) => void;
  allowClear?: boolean;
}

/** Время события 24 ч: час и минуты — отдельные части со списками вариантов, двоеточие уже стоит. */
export const TimeField = ({ id, label, value, onChange, allowClear = false }: IProps) => {
  const { status } = Form.Item.useStatus();
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);
  const [minuteSeed, setMinuteSeed] = useState<string | null>(null);

  const hour = value ? value.format("HH") : "";
  const minute = value ? value.format("mm") : "";

  const commit = (parts: Partial<ITimeParts>) => {
    const nextHour = parts.hour ?? (hour || "00");
    const nextMinute = parts.minute ?? (minute || "00");
    if (nextHour === hour && nextMinute === minute) return;
    onChange?.((value ?? dayjs()).hour(Number(nextHour)).minute(Number(nextMinute)).second(0));
  };

  const handlePasteTime = (text: string): boolean => {
    const parts = parseTimeText(text);
    if (parts) commit(parts);
    return parts !== null;
  };

  const focusMinute = (firstDigit?: string) => {
    minuteRef.current?.focus();
    if (firstDigit) setMinuteSeed(firstDigit);
  };

  const handleFieldMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    hourRef.current?.focus();
  };

  return (
    <div
      role="group"
      aria-label={label}
      onMouseDown={handleFieldMouseDown}
      className={`relative! flex! items-center! w-full! h-11! px-4! rounded-[22px]! border! cursor-text! bg-zinc-100! dark:bg-th-raised! hover:bg-zinc-200/70! dark:hover:bg-th-high! transition-colors! duration-200! focus-within:border-th-accent-500! ${
        status === "error" ? "border-red-500!" : "border-zinc-200! dark:border-th-high/50!"
      }`}
    >
      <TimeSegment
        id={id}
        segment="hour"
        label={`${label}: часы`}
        value={hour}
        inputRef={hourRef}
        seed={null}
        onCommit={(next) => commit({ hour: next })}
        onNext={focusMinute}
        onPasteTime={handlePasteTime}
      />
      <span className="px-0.5! text-sm! text-zinc-500! dark:text-slate-400! pointer-events-none!">:</span>
      <TimeSegment
        id={id ? `${id}-minute` : undefined}
        segment="minute"
        label={`${label}: минуты`}
        value={minute}
        inputRef={minuteRef}
        seed={minuteSeed}
        onSeedUsed={() => setMinuteSeed(null)}
        onCommit={(next) => commit({ minute: next })}
        onPrev={() => hourRef.current?.focus()}
        onPasteTime={handlePasteTime}
      />
      <span className="ml-auto! flex! items-center! text-zinc-400! dark:text-slate-500!">
        {allowClear && value ? (
          <Tooltip title="Очистить">
            <button
              type="button"
              aria-label={`${label}: очистить`}
              onClick={() => onChange?.(null)}
              className="flex! p-0! border-0! bg-transparent! text-inherit! cursor-pointer! hover:text-zinc-600! dark:hover:text-slate-300!"
            >
              <X size={14} />
            </button>
          </Tooltip>
        ) : (
          <Clock size={14} className="pointer-events-none!" />
        )}
      </span>
    </div>
  );
};
