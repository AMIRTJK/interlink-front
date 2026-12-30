import { useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, LoaderCircle, X } from "lucide-react";
import type { IHrDocument } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { useDocumentMutations } from "../../Documents/api";
import type { IDocumentItem } from "../../Documents/model";
import { useUpdateDocumentExpiry } from "../api/useUpdateDocumentExpiry";
import { formatDay, toDay } from "../documentModel";

interface IFieldProps {
  title: string;
  expiresAt: string | null;
  /** Сохранить и перечитать список: до конца поле держит введённое, а не прежний срок. */
  onSave: (day: string) => Promise<unknown>;
}

const MIN_DAY = "1900-01-01";
const MAX_DAY = "9999-12-31";
/** Вкладка открывается и в окне быстрого просмотра (z-9998). */
const TOOLTIP_Z_INDEX = 10000;

const BUTTON_CLASS =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-th-accent-500 transition-colors focus-visible:outline-2 disabled:cursor-default disabled:opacity-60";

// У клика с клавиатуры detail равен нулю. После мыши и касания фокус не переносим:
// на телефоне он открыл бы выбор даты.
const isKeyboardClick = (event: MouseEvent) => event.detail === 0;

const ExpiryField = ({ title, expiresAt, onSave }: IFieldProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const savedDay = toDay(expiresAt);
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
      await onSave(draft);
    } catch {
      // Тост уже показала мутация, введённая дата остаётся в поле.
      setIsSaving(false);
      return;
    }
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
        <span className="sr-only">, документ «{title}»</span>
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
          <Tooltip title="Сохранить срок" zIndex={TOOLTIP_Z_INDEX}>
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
          <Tooltip title="Отменить" zIndex={TOOLTIP_Z_INDEX}>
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

const ServerExpiry = ({ document }: { document: IHrDocument }) => {
  const queryClient = useQueryClient();
  const updateExpiry = useUpdateDocumentExpiry(document);

  const handleSave = async (day: string) => {
    await updateExpiry(day);
    // Сохранение уже запустило обновление списка: ждём его, а не шлём второй запрос.
    await queryClient.refetchQueries(
      { queryKey: [ApiRoutes.GET_HR_DOCUMENTS], type: "active" },
      { cancelRefetch: false },
    );
  };

  return (
    <ExpiryField title={document.title} expiresAt={document.expires_at} onSave={handleSave} />
  );
};

const LocalExpiry = ({ id, title, expiresAt }: { id: string } & Omit<IFieldProps, "onSave">) => {
  const { setExpiry } = useDocumentMutations();

  const handleSave = async (day: string) => {
    await setExpiry(id, day || null);
    toast.success("Срок действия сохранён");
  };

  return <ExpiryField title={title} expiresAt={expiresAt} onSave={handleSave} />;
};

/** Срок действия документа сервера или портала; у аннулированного — только чтение. */
export const DocumentExpiry = ({ item }: { item: IDocumentItem }) => {
  const { local, server, status, title, expiresAt } = item;
  if (status === "cancelled") {
    if (!expiresAt) return null;
    return (
      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
        <CalendarClock size={13} className="shrink-0" aria-hidden />
        Действовал до {formatDay(expiresAt)}
      </p>
    );
  }
  if (server) return <ServerExpiry document={server} />;
  return local && <LocalExpiry id={local.id} title={title} expiresAt={expiresAt} />;
};
