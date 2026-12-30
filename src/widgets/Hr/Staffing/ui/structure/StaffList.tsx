import type { IUnitPerson } from "./model";
import { PersonLink } from "./PersonLink";

interface IProps {
  people: IUnitPerson[];
  unitName: string;
}

/** Высота строки: совпадает с min-h у ссылки. */
export const STAFF_ROW_H = 52;
export const STAFF_VISIBLE_ROWS = 4;

export const StaffList = ({ people, unitName }: IProps) => (
  <ul
    aria-label={`Сотрудники: ${unitName}`}
    className="overflow-y-auto overscroll-contain px-2 pb-2 [scrollbar-width:thin]"
    style={{ maxHeight: STAFF_VISIBLE_ROWS * STAFF_ROW_H }}
  >
    {people.map((person) => (
      <li key={`${person.id}-${person.position}`}>
        <PersonLink
          person={person}
          className="min-h-[52px] gap-2.5 px-1.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-th-high"
          avatarClassName="rounded-xl text-[11px] shadow-sm"
          nameClassName="text-xs font-semibold"
          positionClassName="text-[11px] leading-4"
        />
      </li>
    ))}
  </ul>
);
