import { useId } from "react";
import { cn } from "@shared/lib";
import { FIELD_CLASS, HINT_CLASS, LABEL_CLASS } from "./styles";

interface IProps {
  label: string;
  hint?: string;
  value: string;
  error?: string;
  maxLength: number;
  inputMode?: "numeric" | "decimal" | "tel" | "email";
  onChange: (value: string) => void;
}

/** Подписанное поле с подсказкой; ошибка занимает её место. */
export const TextField = ({
  label,
  hint,
  value,
  error,
  maxLength,
  inputMode,
  onChange,
}: IProps) => {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? noteId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(FIELD_CLASS, "mt-1 h-9")}
      />
      {note && (
        <p
          id={noteId}
          className={cn(HINT_CLASS, "mt-1", error && "text-rose-600! dark:text-rose-400!")}
        >
          {note}
        </p>
      )}
    </div>
  );
};
