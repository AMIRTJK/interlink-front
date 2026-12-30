import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { AppRoutes } from "@shared/config";
import { Avatar } from "@shared/ui";
import type { IDuplicateMatch } from "../../duplicates";
import { resolveEmployeePhotoUrl } from "../../lib";

export const DuplicateCard = ({ user, reasons }: IDuplicateMatch) => {
  const name =
    [user.last_name, user.first_name, user.middle_name].filter(Boolean).join(" ") ||
    user.full_name ||
    "Без имени";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  const departments = user.departments?.length ? user.departments : [user.department];
  const departmentName = departments.map((item) => item?.name).filter(Boolean).join(", ");

  return (
    <li className="ui-glass-soft rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-th-high dark:bg-th-raised/50">
      <div className="flex items-start gap-3">
        <Avatar
          colleague={{
            id: user.id,
            name,
            initials,
            color: "bg-th-accent-600",
            photo: resolveEmployeePhotoUrl(user),
          }}
          allowPreview={false}
          className="h-11 w-11 text-sm"
        />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold break-words text-gray-900 dark:text-slate-100">
            {name}
          </p>
          <p className="truncate text-xs text-gray-600 dark:text-slate-300">
            {user.position || "Должность не указана"}
          </p>
          <p className="truncate text-xs text-gray-500 dark:text-slate-400">
            {departmentName || "Отдел не указан"}
          </p>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {reasons.map((reason) => (
          <span
            key={reason}
            className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:bg-amber-900/35 dark:text-amber-300"
          >
            {reason}
          </span>
        ))}
        <Link
          to={AppRoutes.HR_EMPLOYEE.replace(":id", String(user.id))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Открыть карточку в новой вкладке: ${name}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-th-accent-600 outline-th-accent-500 hover:underline focus-visible:outline-2 dark:text-th-accent-400"
        >
          Открыть карточку
          <ExternalLink size={13} aria-hidden />
        </Link>
      </div>
    </li>
  );
};
