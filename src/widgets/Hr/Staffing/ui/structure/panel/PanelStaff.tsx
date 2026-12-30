import type { IUnitPerson } from "../model";
import { PersonLink } from "../PersonLink";

export const PanelStaff = ({ people }: { people: IUnitPerson[] }) => (
  <section>
    <h3 className="text-sm font-semibold text-zinc-800 dark:text-slate-100">
      Сотрудники подразделения · {people.length}
    </h3>
    <p className="mt-1 text-[11px] leading-4 text-zinc-500 dark:text-slate-400">
      Сюда попадают сотрудники, назначенные на должности подразделения.
    </p>
    {people.length > 0 && (
      <ul className="mt-3 space-y-1">
        {people.map((person) => (
          <li key={`${person.id}-${person.position}`}>
            <PersonLink
              person={person}
              className="gap-3 p-2 hover:bg-th-accent-500/10"
              avatarClassName="rounded-full text-xs"
              nameClassName="text-sm font-medium"
              positionClassName="text-xs"
            />
          </li>
        ))}
      </ul>
    )}
  </section>
);
