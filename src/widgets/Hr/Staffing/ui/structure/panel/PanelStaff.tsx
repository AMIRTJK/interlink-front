import type { IUnitPerson } from "../model";
import { PersonAvatar } from "../PersonAvatar";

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
          <li
            key={`${person.id}-${person.position}`}
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-th-accent-500/10"
          >
            <PersonAvatar
              name={person.name}
              photo={person.photo}
              className="size-9 rounded-full text-xs"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-zinc-800 dark:text-slate-100">
                {person.name}
              </span>
              <span className="block truncate text-xs text-zinc-500 dark:text-slate-400">
                {person.position || "Должность не указана"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
);
