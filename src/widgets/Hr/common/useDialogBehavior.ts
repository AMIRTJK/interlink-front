import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Открытые окна по порядку: Escape и Tab относятся только к верхнему. */
const openDialogs: symbol[] = [];
let originalOverflow = "";

const lockScroll = (id: symbol) => {
  if (openDialogs.length === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  openDialogs.push(id);
};

const unlockScroll = (id: symbol) => {
  openDialogs.splice(openDialogs.indexOf(id), 1);
  if (openDialogs.length === 0) document.body.style.overflow = originalOverflow;
};

const keepFocusInside = (event: KeyboardEvent, panel: HTMLElement) => {
  const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (item) => item.getClientRects().length > 0,
  );
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;

  const active = document.activeElement;
  const isAtStart = active === first || active === panel;
  if (event.shiftKey && isAtStart) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
};

/** Поведение окна: фокус внутри, Escape, возврат фокуса, страница не крутится. */
export const useDialogBehavior = (
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const id = Symbol("hr-dialog");
    const opener = document.activeElement as HTMLElement | null;
    lockScroll(id);
    panelRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openDialogs[openDialogs.length - 1] !== id) return;
      if (event.key === "Tab" && panelRef.current) {
        keepFocusInside(event, panelRef.current);
        return;
      }
      if (event.key !== "Escape") return;
      // Раскрытый список закрывается первым, окно — следующим нажатием.
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[aria-expanded="true"]')) return;
      event.stopPropagation();
      onCloseRef.current();
    };

    // Перехват: к всплытию список уже свёрнут, и отличить его было бы нельзя.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      unlockScroll(id);
      opener?.focus?.({ preventScroll: true });
    };
  }, [panelRef]);
};
