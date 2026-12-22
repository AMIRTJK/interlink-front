import { Activity } from "lucide-react";
import type { IRegistryLetter } from "../../lib/letter";
import { getLetterStatusBadge } from "./letterStatus";
import { getBadgeStyles } from "./badgeStyles";

interface IProps {
  data: IRegistryLetter;
  isIncoming?: boolean;
}

/** Колонка «Статус письма» строки реестра. */
export const LetterStatusColumn = ({ data, isIncoming }: IProps) => {
  const statusBadge = getLetterStatusBadge(
    data,
    isIncoming,
  );
  return (
    <div className="w-[112px] flex-shrink-0 overflow-hidden">
      <div className="flex items-center gap-1 mb-0.5 whitespace-nowrap">
        <Activity
          size={12}
          className="text-gray-400 dark:text-slate-500 flex-shrink-0"
        />
        <span className="text-xs text-gray-500 dark:text-slate-400 truncate">
          Статус письма
        </span>
      </div>
      <div
        className={`text-xs font-mono font-semibold px-2 py-1 rounded truncate ${getBadgeStyles(
          statusBadge.color,
        )}`}
      >
        {statusBadge.label}
      </div>
    </div>
  );
};
