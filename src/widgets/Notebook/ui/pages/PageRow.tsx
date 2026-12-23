import { CloudOff, FileText } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { formatPageDate } from "../../lib/dates";
import { toServerTitle } from "../../lib/content";
import type { ISearchHit } from "../../lib/pages";
import type { INotePage } from "../../model";
import { TEXTS } from "../../texts";
import { FOCUS_RING, ROW, ROW_ACTIVE, ROW_IDLE } from "../common/styles";
import { SectionIcon } from "../sections/SectionIcon";

interface IProps {
  page: INotePage;
  /** Дата, по которой отсортирован список. */
  date: number;
  now: number;
  isActive: boolean;
  /** Только в результатах поиска: раздел и найденный фрагмент. */
  hit?: ISearchHit;
  onSelect: () => void;
}

export const PageRow = ({ page, date, now, isActive, hit, onSelect }: IProps) => {
  const title = toServerTitle(page.title);

  return (
    <li>
      <Tooltip title={title} placement="right" mouseEnterDelay={0.6}>
        <button
          type="button"
          aria-current={isActive ? "true" : undefined}
          onClick={onSelect}
          className={cn(ROW, isActive ? ROW_ACTIVE : ROW_IDLE, FOCUS_RING, "items-start py-2.5")}
        >
          <FileText size={16} aria-hidden className="mt-0.5 shrink-0 opacity-70" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold leading-5">{title}</span>
            {hit?.excerpt && (
              <span className="line-clamp-2 text-[13px] font-normal leading-[18px] text-slate-600 dark:text-slate-300">
                {hit.excerpt.before}
                <mark className="rounded bg-[rgb(var(--th-accent-rgb)/0.22)] text-inherit">
                  {hit.excerpt.match}
                </mark>
                {hit.excerpt.after}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-xs font-normal leading-4 text-slate-600 dark:text-slate-300">
              {hit && (
                <>
                  <SectionIcon color={hit.section.color} />
                  <span className="min-w-0 truncate">{hit.section.title}</span>
                  <span aria-hidden>·</span>
                </>
              )}
              <span className="whitespace-nowrap">{formatPageDate(date, now)}</span>
              {page.isUnsent && (
                <span className="ml-auto inline-flex text-amber-700 dark:text-amber-300">
                  <CloudOff size={14} aria-hidden />
                  <span className="sr-only">{TEXTS.unsent}</span>
                </span>
              )}
            </span>
          </span>
        </button>
      </Tooltip>
    </li>
  );
};
