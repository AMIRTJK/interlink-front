import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@shared/lib";
import { PRIMARY_BUTTON_CLASS } from "../common";
import { ItemFields, type IItemValue } from "./ItemFields";

interface IProps {
  hasCode: boolean;
  validate: (value: IItemValue) => string | null;
  /** Вернёт `false`, если записать не удалось: введённое остаётся в полях. */
  onAdd: (value: IItemValue) => boolean;
}

const EMPTY_VALUE: IItemValue = { name: "", code: "" };

export const AddItemForm = ({ hasCode, validate, onAdd }: IProps) => {
  const errorId = useId();
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(EMPTY_VALUE);
  const [isChecked, setIsChecked] = useState(false);
  const error = isChecked ? validate(value) : null;
  const isEmpty = !value.name.trim() && !value.code.trim();

  const submit = () => {
    setIsChecked(true);
    if (validate(value) || !onAdd(value)) return;
    setValue(EMPTY_VALUE);
    setIsChecked(false);
    firstFieldRef.current?.focus();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex gap-2">
        <ItemFields
          value={value}
          onChange={setValue}
          hasCode={hasCode}
          isInvalid={error !== null}
          namePlaceholder="Добавить значение..."
          errorId={errorId}
          firstFieldRef={firstFieldRef}
        />
        <button
          type="submit"
          disabled={isEmpty}
          aria-label="Добавить"
          className={cn(PRIMARY_BUTTON_CLASS, "shrink-0")}
        >
          <Plus size={16} aria-hidden />
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
};
