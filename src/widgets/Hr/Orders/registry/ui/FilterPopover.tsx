import { type KeyboardEvent, type ReactNode, type RefObject, useId, useRef } from "react";
import { Popover } from "antd";

interface IProps {
  title: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** Кнопка, раскрывающая панель; `triggerRef` стоит на ней. */
  trigger: ReactNode;
  children: ReactNode;
}

/** Всплывающая панель отбора: фокус внутри, Escape и Tab возвращают к кнопке. */
export const FilterPopover = ({
  title,
  isOpen,
  onOpenChange,
  triggerRef,
  trigger,
  children,
}: IProps) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const handleLeave = () => {
    onOpenChange(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return;
    // Раскрытый список закрывается первым, панель — следующим нажатием.
    if (event.target instanceof Element && event.target.closest('[aria-expanded="true"]')) return;
    handleLeave();
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={onOpenChange}
      afterOpenChange={(open) => {
        if (open) panelRef.current?.focus({ preventScroll: true });
      }}
      trigger="click"
      placement="bottom"
      arrow={false}
      destroyOnHidden
      content={
        <div
          ref={panelRef}
          role="dialog"
          aria-labelledby={titleId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className="w-[min(288px,calc(100vw-4rem))] outline-none"
        >
          {/* Панель лежит порталом в конце страницы: Tab за её край ведёт к кнопке. */}
          <span tabIndex={0} onFocus={handleLeave} aria-hidden />
          <div className="max-h-[70dvh] space-y-3 overflow-y-auto p-1">
            <p
              id={titleId}
              className="text-[15px] font-semibold text-slate-800 dark:text-slate-100"
            >
              {title}
            </p>
            {children}
          </div>
          <span tabIndex={0} onFocus={handleLeave} aria-hidden />
        </div>
      }
    >
      <span className="flex min-w-0 max-w-full shrink-0">{trigger}</span>
    </Popover>
  );
};
