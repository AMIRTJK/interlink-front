import { X, Tag } from "lucide-react";
import { Tooltip } from "@shared/ui";

interface IProps {
  formTags: string;
  onFormTagsChange: (val: string) => void;
}

export function PersonalTagsField({ formTags, onFormTagsChange }: IProps) {
  return (
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
            ТЕГИ
          </label>
          <div className="relative">
            <Tag size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa2c8] pointer-events-none" />
            <input
              type="text"
              value={formTags}
              onChange={(e) => onFormTagsChange(e.target.value)}
              placeholder="frontend, дизайн, срочно"
              className="w-full pl-10 pr-10 py-3.5 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] focus:bg-white dark:focus:bg-th-raised focus:border-th-accent-600/40 focus:ring-2 focus:ring-th-accent-600/15 transition-colors"
            />
            {formTags ? (
              <Tooltip title="Очистить">
                <button
                  type="button"
                  onClick={() => onFormTagsChange("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa2c8] hover:text-rose-500 transition-colors cursor-pointer p-0.5"
                  aria-label="Очистить"
                >
                  <X size={14} />
                </button>
              </Tooltip>
            ) : null}
          </div>
          <div className="h-6 flex items-center">
            {formTags.trim() ? (() => {
              const tagsList = formTags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              const MAX_VISIBLE_TAGS = 4;
              const visibleTags = tagsList.slice(0, MAX_VISIBLE_TAGS);
              const hiddenTags = tagsList.slice(MAX_VISIBLE_TAGS);

              return (
                <div className="flex items-center gap-1 flex-nowrap overflow-hidden">
                  {visibleTags.map((tag, idx) => (
                    <Tooltip key={`${tag}-${idx}`} title={`#${tag}`} placement="top">
                      <span
                        className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-th-accent-50 dark:bg-th-accent-950/50 text-th-accent-600 dark:text-th-accent-300 border border-th-accent-200/60 dark:border-th-accent-800/40 truncate max-w-[85px] shrink-0 cursor-default"
                      >
                        #{tag}
                      </span>
                    </Tooltip>
                  ))}
                  {hiddenTags.length > 0 && (
                    <Tooltip
                      title={
                        <div className="flex flex-wrap gap-1 p-1.5 max-w-xs max-h-40 overflow-y-auto">
                          {hiddenTags.map((tag, idx) => (
                            <span
                              key={`${tag}-${idx}`}
                              className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-purple-100 dark:bg-purple-900/80 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-700"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      }
                    >
                      <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-purple-100 hover:bg-purple-200 text-purple-700 dark:bg-purple-950/80 dark:hover:bg-purple-900 dark:text-purple-300 border border-purple-300 dark:border-purple-700 cursor-pointer shrink-0 transition-colors shadow-2xs">
                        +{hiddenTags.length}
                      </span>
                    </Tooltip>
                  )}
                </div>
              );
            })() : null}
          </div>
        </div>
  );
}
