import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import { cn } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { formatDay, getExpiryWarning } from "../../../EmployeePage/documentModel";
import { FIELD_CLASS, IconButton } from "../../../Settings/common";
import { useDocumentMutations } from "../../api";
import type { ILocalDocument } from "../../model";
import { CHIP_CLASS } from "../model";

const MIN_DAY = "1900-01-01";
const MAX_DAY = "9999-12-31";

/** Срок действия документа из временного хранилища; пустая дата — бессрочно. */
export const LocalExpiry = ({ document }: { document: ILocalDocument }) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { setExpiry } = useDocumentMutations();

  const savedDay = document.expiresAt ?? "";
  if (document.status === "cancelled") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
        <CalendarClock size={14} className="shrink-0" aria-hidden />
        {savedDay ? `Действовал до ${formatDay(savedDay)}` : "Срок не был задан"}
      </p>
    );
  }

  const isChanged = draft !== null && draft !== savedDay;
  const warning = getExpiryWarning(savedDay);

  const cancel = () => {
    setDraft(null);
    // Недописанную дату React не видит и сам из поля не уберёт.
    if (inputRef.current) inputRef.current.value = savedDay;
  };

  const save = async () => {
    if (isSaving) return;
    // Недописанную дату поле отдаёт пустой строкой: без проверки она стёрла бы срок.
    if (inputRef.current && !inputRef.current.validity.valid) {
      toast.error("Укажите дату полностью: день, месяц и год");
      return;
    }
    if (draft === null || draft === savedDay) return;
    setIsSaving(true);
    const saved = await setExpiry(document.id, draft || null).catch(() => null);
    setIsSaving(false);
    if (!saved) return;
    setDraft(null);
    toast.success(draft ? "Срок действия сохранён" : "Документ стал бессрочным");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void save();
    } else if (event.key === "Escape") {
      cancel();
    }
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
      >
        <CalendarClock size={14} className="shrink-0" aria-hidden />
        Действует до
      </label>
      <input
        ref={inputRef}
        id={id}
        type="date"
        min={MIN_DAY}
        max={MAX_DAY}
        value={draft ?? savedDay}
        readOnly={isSaving}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        className={cn(FIELD_CLASS, "h-8 w-36 px-2.5 text-xs tabular-nums dark:[color-scheme:dark]")}
      />
      {isChanged && (
        <div className="flex items-center">
          <IconButton
            label="Сохранить срок"
            icon={<Check size={16} />}
            onClick={() => void save()}
            disabled={isSaving}
          />
          <IconButton
            label="Отменить изменение срока"
            icon={<X size={16} />}
            onClick={cancel}
            disabled={isSaving}
          />
        </div>
      )}
      {warning && !isChanged && (
        <span className={cn(CHIP_CLASS, warning.chip)}>{warning.label}</span>
      )}
    </div>
  );
};
