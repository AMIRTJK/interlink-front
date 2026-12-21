import { cn } from "@shared/lib";
import { If } from "../If";
import { CARD_CLS, type TAssignmentTextMode } from "./model";
import { Tooltip } from "../Tooltip/ui";

interface IProps {
  activeMode: TAssignmentTextMode;
  onModeChange: (mode: TAssignmentTextMode) => void;
  readOnly: boolean;
  templates: readonly string[];
  text: string;
  onTextChange?: (value: string) => void;
}

export const AssignmentTextCard = ({
  activeMode,
  onModeChange,
  readOnly,
  templates,
  text,
  onTextChange,
}: IProps) => (
  <div className={CARD_CLS}>
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Поручение
      </span>
      <div className="flex items-center gap-1">
        {(
          [
            { id: "personal", label: "Личные" },
            { id: "template", label: "Шаблон" },
          ] as const
        ).map((tab) => {
          const isActive = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onModeChange(tab.id)}
              className={cn(
                "px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer outline-none! focus:outline-none!",
                isActive
                  ? "bg-th-accent-50 border-th-accent-200 text-th-accent-700 dark:bg-th-accent-900/35 dark:border-th-accent-600/50 dark:text-th-accent-300"
                  : "bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-slate-200",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>

    <div className="h-[74px]">
      <If is={readOnly}>
        <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap line-clamp-3">
          {text || "—"}
        </p>
      </If>
      <If is={!readOnly && activeMode === "template" && templates.length > 0}>
        <div className="grid grid-cols-2 gap-1.5 h-full content-start">
          {templates.slice(0, 4).map((tpl) => (
            <Tooltip key={tpl} title={tpl}>
              <button
                type="button"
                onClick={() => onTextChange?.(tpl)}
                className={cn(
                  "h-[34px] text-left text-[11px] px-2.5 rounded-lg border transition-colors cursor-pointer truncate outline-none!",
                  text === tpl
                    ? "bg-th-accent-50 border-th-accent-300 text-th-accent-700 dark:bg-th-accent-900/35 dark:border-th-accent-600/60 dark:text-th-accent-300"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high dark:hover:border-th-higher",
                )}
              >
                {tpl}
              </button>
            </Tooltip>
          ))}
        </div>
      </If>
      <If is={!readOnly && (activeMode === "personal" || templates.length === 0)}>
        <textarea
          value={text}
          onChange={(e) => onTextChange?.(e.target.value)}
          placeholder="Введите текст поручения..."
          className="w-full h-full bg-transparent border-0 p-0 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none resize-none leading-snug"
        />
      </If>
    </div>
  </div>
);
