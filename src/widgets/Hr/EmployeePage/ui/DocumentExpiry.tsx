import { useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { CalendarClock, Check, LoaderCircle, X } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { useUpdateDocumentExpiry } from "../api/useUpdateDocumentExpiry";
import { toDay, type IEmployeeDocument } from "../documentModel";

interface IProps {
  document: IEmployeeDocument;
  /** Перечитать список: до ответа поле держит введённое, а не прежний срок. */
  onSaved: () => Promise<unknown>;
}

const MIN_DAY = "1900-01-01";
const MAX_DAY = "9999-12-31";

const BUTTON_CLASS =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-th-accent-500 transition-colors focus-visible:outline-2 disabled:cursor-default disabled:opacity-60";

// У клика с клавиатуры detail равен нулю. После мыши и касания фокус не переносим:
// на телефоне он открыл бы выбор даты.
const isKeyboardClick = (event: MouseEvent) => event.detail === 0;

export const DocumentExpiry = ({ document, onSaved }: IProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const updateExpiry = useUpdateDocumentExpiry(document);

  const savedDay = toDay(document.expires_at);
  const isChanged = draft !== null && draft !== savedDay;

  const save = async () => {
    if (isSaving) return;
    // Недописанную дату поле отдаёт пустой строкой: без проверки она стёрла бы срок.
    if (inputRef.current && !inputRef.current.validity.valid) {
      toast.error("Укажите дату полностью: день, месяц и год");
      return;
    }
    if (draft === null || draft === savedDay) return;
    setIsSaving(true);
    try {
      await updateExpiry(draft);
    } catch {
      // Тост уже показал useMutationQuery, введённая дата остаётся в поле.
      setIsSaving(false);
      return;
    }
    await onSaved();
    setDraft(null);
    setIsSaving(false);
  };

  const cancel = () => {
    if (isSaving) return;
    setDraft(null);
    // Недописанную дату React не видит и сам из поля не уберёт.
    if (inputRef.current) inputRef.current.value = savedDay;
  };

  const handleSaveClick = (event: MouseEvent) => {
    if (isKeyboardClick(event)) inputRef.current?.focus();
    void save();
  };

  const handleCancelClick = (event: MouseEvent) => {
    if (isKeyboardClick(event)) inputRef.current?.focus();
    cancel();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      const isIncomplete = inputRef.current?.validity.badInput ?? false;
      if (!isChanged && !isIncomplete) return;
      event.preventDefault();
      event.stopPropagation();
      cancel();
      return;
    }
    // На кнопках Enter — обычное нажатие, иначе «Отменить» сохраняла бы срок.
    if (event.key === "Enter" && event.target === inputRef.current) {
      event.preventDefault();
      void save();
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300"
    >
      <label
        htmlFor={id}
        className="flex basis-full items-center gap-1.5 min-[480px]:basis-auto"
      >
        <CalendarClock size={13} className="shrink-0" aria-hidden />
        Действует до
        <span className="sr-only">, документ «{document.title}»</span>
      </label>
      <input
        ref={inputRef}
        id={id}
        type="date"
        min={MIN_DAY}
        max={MAX_DAY}
        value={draft ?? savedDay}
        readOnly={isSaving}
        aria-busy={isSaving}
        onChange={(event) => setDraft(event.target.value)}
        className="ui-glass-soft h-8 w-36 rounded-xl border border-zinc-200 bg-white px-2.5 text-xs tabular-nums text-slate-700 outline-th-accent-500 focus-visible:outline-2 dark:border-th-higher/60 dark:bg-th-high dark:text-slate-100 dark:[color-scheme:dark]"
      />
      {isChanged && (
        <div className="flex items-center gap-1">
          <Tooltip title="Сохранить срок">
            <button
              type="button"
              onClick={handleSaveClick}
              disabled={isSaving}
              aria-label="Сохранить срок"
              className={cn(
                BUTTON_CLASS,
                "bg-th-accent-600 text-white outline-offset-2 hover:bg-th-accent-700",
              )}
            >
              {isSaving ? (
                <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" />
              ) : (
                <Check size={15} />
              )}
            </button>
          </Tooltip>
          <Tooltip title="Отменить">
            <button
              type="button"
              onClick={handleCancelClick}
              disabled={isSaving}
              aria-label="Отменить изменение срока"
              className={cn(
                BUTTON_CLASS,
                "text-slate-500 hover:bg-slate-500/10 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100",
              )}
            >
              <X size={15} />
            </button>
          </Tooltip>
        </div>
      )}
    </div>
  );
};
