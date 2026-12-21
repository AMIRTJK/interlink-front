import { ChevronRight } from "lucide-react";
import { cn } from "@shared/lib";
import type { HeadingItem } from "./model";
import { Tooltip } from "@shared/ui";

interface IProps {
  headings: HeadingItem[];
  hiddenHeadings: Set<number>;
  collapsed: Set<number>;
  activeHeading: number;
  hasChildren: (index: number) => boolean;
  onToggle: (index: number) => void;
  onGo: (index: number) => void;
}

export const NavigationHeadingsTab = ({
  headings,
  hiddenHeadings,
  collapsed,
  activeHeading,
  hasChildren,
  onToggle,
  onGo,
}: IProps) => (
  <>
    {headings.length === 0 ? (
      <div className="px-3 py-8 text-center text-[11px] text-slate-400 leading-relaxed">
        В документе нет заголовков.
        <br />
        Примените к строке стиль «Заголовок 1» или «Заголовок 2» на
        панели инструментов — и структура появится здесь.
      </div>
    ) : (
      headings.map((h, i) =>
        hiddenHeadings.has(i) ? null : (
          <div
            key={`${h.index}-${h.text}`}
            className={cn(
              "group flex items-start gap-0.5 rounded-lg transition-colors",
              activeHeading === i
                ? "bg-th-accent-50 dark:bg-th-accent-900/35"
                : "hover:bg-slate-100/80 dark:hover:bg-th-high/80",
            )}
            style={{ paddingLeft: (h.level - 1) * 12 }}
          >
            <button
              type="button"
              onClick={() => onToggle(i)}
              className={cn(
                "mt-1 p-0.5 rounded text-slate-400 hover:text-slate-700 transition-transform cursor-pointer flex-shrink-0 dark:hover:text-slate-200",
                !hasChildren(i) && "invisible",
                !collapsed.has(i) && "rotate-90",
              )}
              aria-label={collapsed.has(i) ? "Развернуть" : "Свернуть"}
            >
              <ChevronRight size={12} />
            </button>
            <Tooltip title={h.text}>
              <button
                type="button"
                onClick={() => onGo(h.index)}
                className={cn(
                  "flex-1 text-left py-1 pr-2 text-xs leading-snug cursor-pointer truncate",
                  activeHeading === i
                    ? "text-th-accent-700 font-semibold"
                    : "text-slate-600 dark:text-slate-300",
                  h.level === 1 && "font-semibold",
                )}
              >
                {h.text}
              </button>
            </Tooltip>
          </div>
        ),
      )
    )}
  </>
);
