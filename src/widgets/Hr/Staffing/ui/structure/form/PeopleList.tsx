import { useId, useState, type KeyboardEvent, type RefObject } from "react";
import { Check, Search } from "lucide-react";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../../model";
import { PersonAvatar } from "../PersonAvatar";
import { getFullName, getPositionText } from "./people";

interface IProps {
  searchRef: RefObject<HTMLInputElement | null>;
  people: IEmployee[];
  value: number | null;
  onSelect: (id: number | null) => void;
  onClose: () => void;
}

const ROW =
  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-zinc-800 dark:text-slate-100";
const ACTIVE = "bg-th-accent-500/10";

export const PeopleList = ({ searchRef, people, value, onSelect, onClose }: IProps) => {
  const listId = useId();
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const query = search.trim().toLowerCase();
  const found = people.filter((person) =>
    `${getFullName(person)} ${person.position}`.toLowerCase().includes(query),
  );
  // «Не выбран» — первый пункт, пока ничего не ищут.
  const ids = [...(query ? [] : [null]), ...found.map((person) => person.id)];
  const getOptionId = (index: number) => `${listId}-${index}`;

  const moveTo = (index: number) => {
    setActive(index);
    document.getElementById(getOptionId(index))?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") moveTo(Math.min(active + 1, ids.length - 1));
    else if (event.key === "ArrowUp") moveTo(Math.max(active - 1, 0));
    else if (event.key === "Enter") {
      const id = ids[active];
      if (id !== undefined) onSelect(id);
    } else if (event.key === "Escape") {
      // Закрываем только список, а не всё окно.
      event.stopPropagation();
      onClose();
    } else return;
    event.preventDefault();
  };

  return (
    <>
      <div className="flex items-center border-b border-zinc-200 px-3 dark:border-th-high/50">
        <Search className="mr-2 size-4 shrink-0 text-zinc-500 dark:text-slate-400" />
        <input
          ref={searchRef}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={ids.length > 0 ? getOptionId(active) : undefined}
          aria-label="Поиск по имени или должности"
          placeholder="Поиск по имени или должности"
          value={search}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setSearch(event.target.value);
            setActive(0);
          }}
          className="h-10 w-full bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-500 dark:text-slate-100 dark:placeholder:text-slate-400"
        />
      </div>
      <div id={listId} role="listbox" aria-label="Сотрудники" className="max-h-[300px] overflow-y-auto p-1">
        {ids.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500 dark:text-slate-400">
            Сотрудник не найден.
          </p>
        )}
        {!query && (
          <button
            id={getOptionId(0)}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={value === null}
            onMouseMove={() => setActive(0)}
            onClick={() => onSelect(null)}
            className={cn(ROW, "text-zinc-500 dark:text-slate-400", active === 0 && ACTIVE)}
          >
            Не выбран
          </button>
        )}
        {found.map((person, order) => {
          const index = query ? order : order + 1;
          return (
            <button
              key={person.id}
              id={getOptionId(index)}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={person.id === value}
              onMouseMove={() => setActive(index)}
              onClick={() => onSelect(person.id)}
              className={cn(
                ROW,
                "[contain-intrinsic-size:auto_48px] [content-visibility:auto]",
                active === index && ACTIVE,
              )}
            >
              <PersonAvatar
                name={getFullName(person)}
                photo={person.avatarPhoto}
                className="size-7 rounded-full text-[10px]"
              />
              <span className="min-w-0">
                <span className="block truncate">{getFullName(person)}</span>
                <span className="block truncate text-xs text-zinc-500 dark:text-slate-400">
                  {getPositionText(person)}
                </span>
              </span>
              {person.id === value && <Check className="ml-auto size-4 shrink-0" />}
            </button>
          );
        })}
      </div>
    </>
  );
};
