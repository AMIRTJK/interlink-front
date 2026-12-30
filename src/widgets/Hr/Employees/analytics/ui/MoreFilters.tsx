import { useRef, useState, type KeyboardEvent } from "react";
import { Popover } from "antd";
import { SlidersHorizontal } from "lucide-react";
import { POPOVER_Z_INDEX } from "../model";
import { MoreFiltersForm, type IMoreFiltersProps } from "./MoreFiltersForm";
import { useEscapeFirst } from "./useEscapeFirst";

interface IProps extends IMoreFiltersProps {
  activeCount: number;
}

/** Кнопка «Ещё фильтры» с поповером редких условий. */
export const MoreFilters = ({ activeCount, ...form }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleClose = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };
  useEscapeFirst(isOpen, handleClose);

  // Поповер лежит порталом в конце страницы: без этого Tab с последнего поля
  // ушёл бы из окна, а не вернулся к кнопке.
  const handleTab = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const fields = [
      ...(contentRef.current?.querySelectorAll<HTMLElement>("input:not([disabled])") ?? []),
    ];
    const edge = event.shiftKey ? fields[0] : fields[fields.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    handleClose();
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      afterOpenChange={(open) => {
        if (open) contentRef.current?.querySelector("input")?.focus({ preventScroll: true });
      }}
      trigger="click"
      placement="bottomRight"
      arrow={false}
      zIndex={POPOVER_Z_INDEX}
      content={
        <div
          ref={contentRef}
          role="dialog"
          aria-label="Дополнительные фильтры"
          onKeyDown={handleTab}
          className="max-h-[70dvh] w-[min(380px,calc(100vw-4rem))] overflow-y-auto p-1"
        >
          <MoreFiltersForm {...form} />
        </div>
      }
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="ui-glass-soft inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-slate-700 outline-th-accent-500 transition-colors hover:border-th-accent-400 hover:text-th-accent-700 focus-visible:outline-2 aria-expanded:border-th-accent-500 aria-expanded:text-th-accent-700 dark:border-th-high dark:bg-th-raised dark:text-slate-200 dark:hover:text-th-accent-300 dark:aria-expanded:text-th-accent-300"
      >
        <SlidersHorizontal size={15} aria-hidden />
        Ещё фильтры
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-th-accent-600 px-1 text-[11px] font-semibold text-white">
            {activeCount}
          </span>
        )}
      </button>
    </Popover>
  );
};
