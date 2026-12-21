import { ChevronRight, Search } from "lucide-react";
import { Translations } from "../../../lib/translations";

interface IProps {
  groups: string[];
  t: Translations;
}

/** Общие группы с собеседником. */
export const ContactMutualGroups = ({ groups, t }: IProps) => (
  <div className="px-5 py-3">
    <p
      className="text-[10px] uppercase tracking-wider mb-2 text-[var(--th-text-faint)]"
    >
      {t.mutualGroups}
    </p>
    <div className="space-y-1">
      {groups.map((group) => (
        <button
          key={group}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 ease-in-out group hover:bg-[var(--th-hover-bg)]"
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[var(--th-accent-text)] bg-[var(--th-accent-soft-strong)]">
              <Search className="w-3 h-3" />
            </div>
            <span className="text-xs font-medium text-[var(--th-text-muted)]">
              {group}
            </span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 transition-colors duration-200 text-[var(--th-text-faint)] group-hover:text-[var(--th-accent-text)]" />
        </button>
      ))}
    </div>
  </div>
);
