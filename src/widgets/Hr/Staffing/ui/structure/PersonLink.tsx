import { Link } from "react-router-dom";
import { AppRoutes } from "@shared/config";
import { cn } from "@shared/lib";
import type { IUnitPerson } from "./model";
import { PersonAvatar } from "./PersonAvatar";

interface IProps {
  person: IUnitPerson;
  className?: string;
  avatarClassName?: string;
  nameClassName?: string;
  positionClassName?: string;
}

/** Строка сотрудника, которая ведёт в его карточку. */
export const PersonLink = ({ person, className, ...props }: IProps) => (
  <Link
    to={AppRoutes.HR_EMPLOYEE.replace(":id", String(person.id))}
    draggable={false}
    className={cn(
      "flex min-w-0 items-center rounded-xl outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-th-accent-500",
      className,
    )}
  >
    <PersonAvatar
      name={person.name}
      photo={person.photo}
      className={cn("size-9", props.avatarClassName)}
    />
    <span className="min-w-0 flex-1">
      <span className={cn("block truncate text-zinc-800 dark:text-slate-100", props.nameClassName)}>
        {person.name}
      </span>
      <span
        className={cn("block truncate text-zinc-500 dark:text-slate-400", props.positionClassName)}
      >
        {person.position || "Должность не указана"}
      </span>
    </span>
  </Link>
);
