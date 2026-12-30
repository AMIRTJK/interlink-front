import type { ReactNode } from "react";
import {
  LoaderCircle,
  PanelBottom,
  PanelLeft,
  PanelRight,
  PanelTop,
  Printer,
  Save,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { PANEL_POSITION_LABELS, PANEL_POSITIONS, type TPanelPosition } from "../model";

const POSITION_ICONS: Record<TPanelPosition, LucideIcon> = {
  left: PanelLeft,
  right: PanelRight,
  top: PanelTop,
  bottom: PanelBottom,
};

interface IProps {
  position: TPanelPosition;
  /** Не передан — экран узкий, выбирать не из чего. */
  onPositionChange?: (position: TPanelPosition) => void;
  onPrint: () => void;
  /** Не передан — документ не правят. */
  onSave?: () => void;
  isDirty: boolean;
  isBusy: boolean;
  /** Кнопки раздела: например, «Создать на основе». */
  children?: ReactNode;
}

export const SheetActions = ({
  position,
  onPositionChange,
  onPrint,
  onSave,
  isDirty,
  isBusy,
  children,
}: IProps) => (
  <div className="flex flex-wrap items-center gap-2">
    {onPositionChange && (
      <div
        role="group"
        aria-label="Место панели сведений"
        className="ui-glass-soft flex h-9 items-center gap-0.5 rounded-full border border-zinc-200 px-1 dark:border-th-high"
      >
        {PANEL_POSITIONS.map((item) => {
          const Icon = POSITION_ICONS[item];
          return (
            <Tooltip key={item} title={PANEL_POSITION_LABELS[item]}>
              <button
                type="button"
                onClick={() => onPositionChange(item)}
                aria-label={PANEL_POSITION_LABELS[item]}
                aria-pressed={item === position}
                className={cn(
                  "grid size-7 cursor-pointer place-items-center rounded-full outline-th-accent-500 transition-colors focus-visible:outline-2",
                  item === position
                    ? "bg-th-accent-500/15 text-th-accent-700 dark:text-th-accent-400"
                    : "text-slate-600 hover:bg-slate-500/10 dark:text-slate-300",
                )}
              >
                <Icon size={16} strokeWidth={1.75} aria-hidden />
              </button>
            </Tooltip>
          );
        })}
      </div>
    )}
    <button
      type="button"
      onClick={onPrint}
      className={cn(SECONDARY_BUTTON_CLASS, "h-9 px-4 text-[13px]")}
    >
      <Printer size={15} aria-hidden /> Печать / PDF
    </button>
    {children}
    {onSave && (
      <Tooltip title={isDirty ? "Ctrl+S" : ""}>
        <button
          type="button"
          onClick={onSave}
          disabled={!isDirty || isBusy}
          className={PRIMARY_BUTTON_CLASS}
        >
          {isBusy ? (
            <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <Save size={15} aria-hidden />
          )}
          Сохранить
        </button>
      </Tooltip>
    )}
  </div>
);
