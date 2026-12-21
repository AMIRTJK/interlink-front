import * as React from "react";

/** Вызывает onOutside при нажатии мыши вне элемента ref. */
export function useOutsideMouseDown(
  ref: React.RefObject<HTMLElement | null>,
  onOutside: () => void,
) {
  const onOutsideRef = React.useRef(onOutside);

  React.useEffect(() => {
    onOutsideRef.current = onOutside;
  }, [onOutside]);

  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOutsideRef.current();
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref]);
}
