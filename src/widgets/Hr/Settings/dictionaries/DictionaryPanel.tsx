import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../Employees/model";
import { CARD_CLASS, ConfirmDialog, createId, HINT_CLASS } from "../common";
import { AddItemForm } from "./AddItemForm";
import { DictionaryRow } from "./DictionaryRow";
import type { IItemValue } from "./ItemFields";
import { buildRows, validateItem } from "./lib";
import { DICTIONARY_LABELS, type IDictionaryItem, type TDictionaryId } from "./model";
import { RenameItemForm } from "./RenameItemForm";

interface IProps {
  id: TDictionaryId;
  items: IDictionaryItem[];
  employees: IEmployee[];
  onChange: (change: (items: IDictionaryItem[]) => IDictionaryItem[]) => boolean;
  onDirtyChange: (isDirty: boolean) => void;
  guard: (action: () => void) => void;
}

export const DictionaryPanel = ({
  id,
  items,
  employees,
  onChange,
  onDirtyChange,
  guard,
}: IProps) => {
  const [editedId, setEditedId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<IDictionaryItem | null>(null);
  const hasCode = id === "timesheetCodes";
  const rows = buildRows(id, items, employees);

  const add = ({ name, code }: IItemValue) =>
    onChange((current) => [...current, { id: createId(), name: name.trim(), code: code.trim() }]);

  const rename = (itemId: string, { name, code }: IItemValue) => {
    const isSaved = onChange((current) =>
      current.map((item) =>
        item.id === itemId ? { ...item, name: name.trim(), code: code.trim() } : item,
      ),
    );
    if (isSaved) setEditedId(null);
  };

  const remove = () => {
    if (deleting) onChange((current) => current.filter((item) => item.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <section aria-label={DICTIONARY_LABELS[id]} className={cn(CARD_CLASS, "min-w-0 p-4 sm:p-5")}>
      <h3 className="text-[15px] font-semibold">{DICTIONARY_LABELS[id]}</h3>
      <p className={cn(HINT_CLASS, "mb-4 mt-0.5")}>
        Списки подготовлены для будущих форм. Изменение справочника не меняет карточки сотрудников.
      </p>
      <AddItemForm
        hasCode={hasCode}
        validate={(value) => validateItem(items, value, hasCode)}
        onAdd={add}
      />
      {rows.length > 0 ? (
        <ul className="mt-3 divide-y divide-zinc-200 dark:divide-th-high/70">
          {rows.map((row) => (
            <li key={row.key}>
              {row.item && row.item.id === editedId ? (
                <RenameItemForm
                  item={row.item}
                  hasCode={hasCode}
                  validate={(value) => validateItem(items, value, hasCode, row.key)}
                  onSubmit={(value) => rename(row.key, value)}
                  onCancel={() => setEditedId(null)}
                  onDirtyChange={onDirtyChange}
                />
              ) : (
                <DictionaryRow
                  row={row}
                  onSave={(name) => add({ name, code: "" })}
                  onRename={(item) => guard(() => setEditedId(item.id))}
                  onDelete={setDeleting}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-[13px] text-slate-600 dark:text-slate-300">
          Добавьте первое значение в справочник.
        </p>
      )}
      <AnimatePresence>
        {deleting && (
          <ConfirmDialog
            key="delete"
            title="Удалить значение?"
            text={`«${deleting.name}» будет удалено из справочника. Карточки сотрудников не изменятся.`}
            confirmText="Удалить"
            onConfirm={remove}
            onClose={() => setDeleting(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
