import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import { IconButton, useReportDirty } from "../common";
import { ItemFields, type IItemValue } from "./ItemFields";
import type { IDictionaryItem } from "./model";

interface IProps {
  item: IDictionaryItem;
  hasCode: boolean;
  validate: (value: IItemValue) => string | null;
  onSubmit: (value: IItemValue) => void;
  onCancel: () => void;
  onDirtyChange: (isDirty: boolean) => void;
}

const focusOnMount = (input: HTMLInputElement | null) => input?.focus();

export const RenameItemForm = ({
  item,
  hasCode,
  validate,
  onSubmit,
  onCancel,
  onDirtyChange,
}: IProps) => {
  const errorId = useId();
  const [value, setValue] = useState<IItemValue>({ name: item.name, code: item.code });
  const error = validate(value);
  useReportDirty(value.name !== item.name || value.code !== item.code, onDirtyChange);

  return (
    <form
      className="py-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!error) onSubmit(value);
      }}
    >
      <div className="flex items-center gap-1.5">
        <ItemFields
          value={value}
          onChange={setValue}
          hasCode={hasCode}
          isInvalid={error !== null}
          namePlaceholder="Название"
          errorId={errorId}
          firstFieldRef={focusOnMount}
        />
        <IconButton
          label="Сохранить"
          icon={<Check size={16} />}
          type="submit"
          disabled={error !== null}
        />
        <IconButton label="Отменить" icon={<X size={16} />} onClick={onCancel} />
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
};
