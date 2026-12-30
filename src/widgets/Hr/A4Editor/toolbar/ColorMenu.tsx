import { useState } from "react";
import { Popover } from "antd";
import type { LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { IColorOption } from "../model";

interface IProps {
  label: string;
  icon: LucideIcon;
  colors: readonly IColorOption[];
  /** Кнопка возврата к обычному виду: «Авто», «Без выделения». */
  resetText: string;
  resetValue: string;
  onSelect: (color: string) => void;
}

export const ColorMenu = ({ label, icon: Icon, colors, resetText, resetValue, onSelect }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (color: string) => {
    setIsOpen(false);
    onSelect(color);
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger="click"
      placement="bottom"
      arrow={false}
      content={
        <div role="group" aria-label={label}>
          <p className="mb-2 text-xs font-medium text-slate-700 dark:text-slate-200">{label}</p>
          <div className="flex gap-1.5">
            {colors.map((color) => (
              <Tooltip key={color.value} title={color.label}>
                <button
                  type="button"
                  aria-label={color.label}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelect(color.value)}
                  style={{ backgroundColor: color.value }}
                  className="size-6 cursor-pointer rounded-full border border-slate-500/30 outline-offset-2 outline-th-accent-500 focus-visible:outline-2"
                />
              </Tooltip>
            ))}
          </div>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => handleSelect(resetValue)}
            className="mt-2 w-full cursor-pointer rounded-xl py-1.5 text-xs font-medium text-slate-700 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 dark:text-slate-200"
          >
            {resetText}
          </button>
        </div>
      }
    >
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-slate-700 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 dark:text-slate-200"
      >
        <Icon size={16} strokeWidth={1.75} aria-hidden />
      </button>
    </Popover>
  );
};
