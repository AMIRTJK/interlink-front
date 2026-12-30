import { useEffect, useRef } from "react";

/**
 * Escape закрывает поповер раньше окна. `HrDialog` слушает клавиши перехватом на
 * window; слушатели одного узла вызываются по порядку подписки, а эффекты
 * вложенных компонентов срабатывают раньше родительских. Поэтому подписка —
 * один раз при монтировании, вместе с окном, и только из компонента внутри него.
 */
export const useEscapeFirst = (isOpen: boolean, onClose: () => void) => {
  const stateRef = useRef({ isOpen, onClose });
  useEffect(() => {
    stateRef.current = { isOpen, onClose };
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !stateRef.current.isOpen) return;
      // Раскрытый список внутри поповера закрывается сам и ещё раньше.
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[role="combobox"][aria-expanded="true"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      stateRef.current.onClose();
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);
};
