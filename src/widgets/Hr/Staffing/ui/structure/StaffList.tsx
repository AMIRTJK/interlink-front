import type { IUnitPerson } from "./model";
import { PersonAvatar } from "./PersonAvatar";

interface IProps {
  people: IUnitPerson[];
  unitName: string;
}

export const STAFF_ROW_H = 52;
export const STAFF_VISIBLE_ROWS = 4;

export const StaffList = ({ people, unitName }: IProps) => (
  <ul
    aria-label={`Сотрудники: ${unitName}`}
    className="overflow-y-auto overscroll-contain px-2 pb-2 [scrollbar-width:thin]"
    style={{ maxHeight: STAFF_VISIBLE_ROWS * STAFF_ROW_H }}
  >
    {people.map((person) => (
      <li
        key={`${person.id}-${person.position}`}
        className="flex min-w-0 items-center gap-2.5 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-zinc-100 dark:hover:bg-th-high"
        style={{ minHeight: STAFF_ROW_H }}
      >
        <PersonAvatar
          name={person.name}
          photo={person.photo}
          className="size-9 rounded-xl text-[11px] shadow-sm"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-zinc-800 dark:text-slate-100">
            {person.name}
          </span>
          <span className="block truncate text-[11px] leading-4 text-zinc-500 dark:text-slate-400">
            {person.position || "Должность не указана"}
          </span>
        </span>
      </li>
    ))}
  </ul>
);
