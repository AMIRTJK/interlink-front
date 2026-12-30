import { X } from "lucide-react";
import type { IDocumentType } from "../catalog";
import { SECONDARY_BUTTON_CLASS } from "../../Settings/common";

interface IProps {
  types: IDocumentType[];
  isDisabled: boolean;
  onRemove: (id: string) => void;
  onClear: () => void;
}

/** Всё выбранное, в том числе скрытое поиском или другой категорией. */
export const SelectedTypes = ({ types, isDisabled, onRemove, onClear }: IProps) => (
  <div className="flex items-start gap-3">
    <ul
      aria-label="Выбранные документы"
      className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto overscroll-contain py-0.5 sm:max-h-[62px] sm:flex-wrap sm:overflow-y-auto"
    >
      {types.map(({ id, name }) => (
        <li
          key={id}
          className="flex h-7 max-w-60 shrink-0 items-center gap-1 rounded-full bg-th-accent-100 pl-3 pr-1 text-xs font-medium text-th-accent-800 dark:bg-th-accent-900/50 dark:text-th-accent-200"
        >
          <span className="truncate">{name}</span>
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onRemove(id)}
            aria-label={`Убрать из выбора: ${name}`}
            className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full -outline-offset-1 outline-th-accent-500 transition-colors hover:bg-th-accent-600/15 focus-visible:outline-2 disabled:cursor-default"
          >
            <X size={12} />
          </button>
        </li>
      ))}
    </ul>
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClear}
      className={`${SECONDARY_BUTTON_CLASS} shrink-0 disabled:cursor-default disabled:opacity-50`}
    >
      Снять выбор
    </button>
  </div>
);
