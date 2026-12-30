import { useRef, useState } from "react";
import { Popover } from "antd";
import { ChevronsUpDown } from "lucide-react";
import type { IEmployee } from "../../../model";
import { PersonAvatar } from "../PersonAvatar";
import { PeopleList } from "./PeopleList";
import { getFullName } from "./people";

interface IProps {
  people: IEmployee[];
  value: number | null;
  onChange: (id: number | null) => void;
}

const MIN_LIST_WIDTH = 256;
const POPOVER_STYLES = { container: { padding: 0, overflow: "hidden" } };

export const HeadPicker = ({ people, value, onChange }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [width, setWidth] = useState(MIN_LIST_WIDTH);
  const searchRef = useRef<HTMLInputElement>(null);
  const chosen = people.find((person) => person.id === value);

  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      destroyOnHidden
      open={isOpen}
      onOpenChange={setIsOpen}
      // Пока список скрыт, браузер не даёт поставить в него фокус.
      afterOpenChange={(open) => open && searchRef.current?.focus()}
      styles={POPOVER_STYLES}
      content={
        <div style={{ width }}>
          <PeopleList
            searchRef={searchRef}
            people={people}
            value={value}
            onClose={() => setIsOpen(false)}
            onSelect={(id) => {
              onChange(id);
              setIsOpen(false);
            }}
          />
        </div>
      }
    >
      <button
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Руководитель из списка сотрудников"
        // Список шириной с поле, как у обычного выпадающего списка.
        onClick={(event) => setWidth(Math.max(MIN_LIST_WIDTH, event.currentTarget.offsetWidth))}
        className="flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border border-zinc-200 bg-zinc-50 px-3 text-left text-sm text-zinc-800 outline-none focus-visible:ring-1 focus-visible:ring-th-accent-500 dark:border-th-high dark:bg-th-base dark:text-slate-100"
      >
        {chosen ? (
          <span className="flex min-w-0 items-center gap-2">
            <PersonAvatar
              name={getFullName(chosen)}
              photo={chosen.avatarPhoto}
              className="size-6 rounded-full text-[9px]"
            />
            <span className="truncate">{getFullName(chosen)}</span>
          </span>
        ) : (
          <span className="text-zinc-500 dark:text-slate-400">Выбрать сотрудника</span>
        )}
        <ChevronsUpDown className="size-4 shrink-0 text-zinc-500 dark:text-slate-400" />
      </button>
    </Popover>
  );
};
