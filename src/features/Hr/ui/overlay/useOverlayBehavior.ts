import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const keepFocusInside = (event: KeyboardEvent, panel: HTMLElement) => {
  const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;

  const active = document.activeElement;
  // Кнопка с фокусом могла исчезнуть при смене шага окна — тогда возвращаемся в него.
  const isOutside = !active || active === panel || !panel.contains(active);
  if (event.shiftKey && (isOutside || active === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (isOutside || active === last)) {
    event.preventDefault();
    first.focus();
  }
};

/** Окно поверх формы: фокус внутри, Escape закрывает только его, затем фокус возвращается. */
export const useOverlayBehavior = (
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const active = document.activeElement;
    const opener = active instanceof HTMLElement ? active : null;
    panelRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab" && panelRef.current) {
        keepFocusInside(event, panelRef.current);
        return;
      }
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onCloseRef.current();
    };

    // Перехват: форма под окном слушает Escape на window при всплытии и закрылась бы вместе с ним.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      opener?.focus({ preventScroll: true });
    };
  }, [panelRef]);
};
