import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Briefcase } from "lucide-react";
import { If } from "@shared/ui";
import { suggestPositions } from "../positions";
import { IconInput } from "./inputs";

const NOT_SELECTED = -1;

interface IProps {
  value?: string;
  onChange: (value: string) => void;
  positions: string[];
  hasError?: boolean;
}

/** Должность: свободный ввод с подсказками из уже заведённых. */
export const PositionInput = ({ value, onChange, positions, hasError }: IProps) => {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(NOT_SELECTED);

  const suggestions = isOpen ? suggestPositions(positions, value) : [];
  const isListVisible = suggestions.length > 0;
  const activePosition = suggestions[activeIndex];

  const open = () => {
    setIsOpen(true);
    setActiveIndex(NOT_SELECTED);
  };
  const close = () => setIsOpen(false);

  const handleSelect = (position: string) => {
    onChange(position);
    close();
  };

  const moveTo = (index: number) => {
    const next = (index + suggestions.length) % suggestions.length;
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isListVisible) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        open();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveTo(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveTo(activeIndex === NOT_SELECTED ? suggestions.length - 1 : activeIndex - 1);
        break;
      case "Enter":
        // Пока открыты подсказки, Enter относится к ним, а не к отправке формы.
        event.preventDefault();
        if (activePosition === undefined) close();
        else handleSelect(activePosition);
        break;
      case "Escape":
        // Окно формы слушает Escape на window и закрылось бы вместе с подсказками.
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
    }
  };

  return (
    <div className="relative">
      <IconInput
        placeholder="Менеджер"
        icon={<Briefcase size={14} />}
        value={value}
        hasError={hasError}
        autoComplete="off"
        role="combobox"
        aria-label="Должность"
        aria-autocomplete="list"
        aria-expanded={isListVisible}
        aria-controls={isListVisible ? listId : undefined}
        aria-activedescendant={
          activePosition === undefined ? undefined : `${listId}-${activeIndex}`
        }
        onChange={(event) => {
          onChange(event.target.value);
          open();
        }}
        onClick={open}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      <If is={isListVisible}>
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Подсказки должностей"
          // Иначе поле потеряет фокус и список закроется раньше, чем сработает клик.
          onMouseDown={(event) => event.preventDefault()}
          className="ui-glass-overlay absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-th-raised dark:bg-th-base"
        >
          {suggestions.map((position, index) => (
            <li
              key={position}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => handleSelect(position)}
              className={`cursor-pointer px-3 py-2 text-sm break-words text-gray-700 dark:text-slate-300 ${
                index === activeIndex
                  ? "bg-th-accent-50 dark:bg-th-accent-950/40"
                  : "hover:bg-gray-50 dark:hover:bg-th-raised/50"
              }`}
            >
              {position}
            </li>
          ))}
        </ul>
      </If>
    </div>
  );
};
