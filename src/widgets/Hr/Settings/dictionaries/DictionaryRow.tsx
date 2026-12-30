import { Pencil, Trash2 } from "lucide-react";
import { IconButton, SECONDARY_BUTTON_CLASS } from "../common";
import type { IDictionaryRow } from "./lib";
import type { IDictionaryItem } from "./model";

interface IProps {
  row: IDictionaryRow;
  onSave: (name: string) => void;
  onRename: (item: IDictionaryItem) => void;
  onDelete: (item: IDictionaryItem) => void;
}

const describeRow = ({ item, employees }: IDictionaryRow) => {
  const source = item ? "В справочнике" : "Из карточек сотрудников";
  return employees === null ? null : `Сотрудников: ${employees} · ${source}`;
};

export const DictionaryRow = ({ row, onSave, onRename, onDelete }: IProps) => {
  const { item, name } = row;
  const description = describeRow(row);
  return (
    <div className="flex min-h-13 items-center gap-3 py-2">
      {item?.code && (
        <span className="max-w-28 shrink-0 truncate rounded-lg bg-slate-500/10 px-2 py-1 text-xs font-semibold">
          {item.code}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 wrap-anywhere text-[13px] font-medium">{name}</p>
        {description && (
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      {item ? (
        <div className="flex shrink-0">
          <IconButton
            label={`Изменить: ${name}`}
            icon={<Pencil size={15} />}
            onClick={() => onRename(item)}
          />
          <IconButton
            label={`Удалить: ${name}`}
            icon={<Trash2 size={15} />}
            onClick={() => onDelete(item)}
            isDanger
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onSave(name)}
          aria-label={`В справочник: ${name}`}
          className={`${SECONDARY_BUTTON_CLASS} shrink-0`}
        >
          В справочник
        </button>
      )}
    </div>
  );
};
