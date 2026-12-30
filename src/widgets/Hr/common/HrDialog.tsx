import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@shared/lib";
import { useDialogBehavior } from "./useDialogBehavior";

interface IProps {
  /** Название окна для экранного диктора. */
  label: string;
  onClose: () => void;
  /** `center` — окно по центру, `screen` — рабочая область почти во весь экран. */
  size?: "center" | "screen";
  className?: string;
  children: ReactNode;
}

const PANEL_SIZE_CLASS = {
  center: "max-h-[calc(100dvh-2rem)] max-w-[768px]",
  screen: "h-[calc(100dvh-1rem)] max-w-none",
};

/**
 * Окно HR-модуля: подложка, стеклянная панель и крестик. Прокрутку, шапку и
 * подвал раскладывает содержимое — панель сама `flex flex-col overflow-hidden`.
 * Чтобы сработало закрытие с анимацией, оборачивается в `AnimatePresence`.
 */
export const HrDialog = ({ label, onClose, size = "center", className, children }: IProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion();
  useDialogBehavior(panelRef, onClose);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "fixed inset-0 z-[9998] flex items-center justify-center bg-th-base/50",
        size === "screen" ? "p-2" : "p-4",
      )}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        initial={isReducedMotion ? false : { y: 14 }}
        animate={{ y: 0 }}
        exit={isReducedMotion ? undefined : { y: 14 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "ui-glass-overlay relative flex w-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white text-slate-800 shadow-2xl outline-none dark:border-th-high dark:bg-th-raised dark:text-slate-100",
          PANEL_SIZE_CLASS[size],
          className,
        )}
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 z-20 grid size-8 cursor-pointer place-items-center rounded-lg text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <X size={17} />
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  );
};
