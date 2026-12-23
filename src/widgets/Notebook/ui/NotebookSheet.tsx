import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useFillHeight } from "../lib/useFillHeight";
import { useLayoutMode } from "../lib/useLayoutMode";
import { createSheetHost, placeSheetHost } from "../lib/sheetHost";
import { SHEET_BOTTOM_RESERVE_PX, SHEET_MIN_HEIGHT_PX, type TLayoutMode } from "../model";

/** Открытые поверх листа окна и меню antd: первый Esc закрывает их. */
const OPEN_POPUPS =
  ".ant-modal-wrap:not([style*='display: none']), .ant-dropdown:not(.ant-dropdown-hidden), .ant-popover:not(.ant-popover-hidden)";

interface IProps {
  isExpanded: boolean;
  onCollapse: () => void;
  children: (mode: TLayoutMode) => ReactNode;
}

/**
 * Лист блокнота: на странице занимает экран до низа, по кнопке — весь экран.
 * Вкладка кабинета сдвигается через transform, и `position: fixed` внутри неё
 * отсчитывался бы от вкладки, поэтому полный экран живёт в `document.body`.
 */
export const NotebookSheet = ({ isExpanded, onCollapse, children }: IProps) => {
  const [host] = useState(createSheetHost);
  const { ref, offset } = useFillHeight<HTMLDivElement>(SHEET_BOTTOM_RESERVE_PX);
  const mode = useLayoutMode(host);

  useLayoutEffect(() => {
    if (ref.current) placeSheetHost(host, ref.current, isExpanded);
  }, [host, ref, isExpanded]);

  useLayoutEffect(() => () => host.remove(), [host]);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (!document.querySelector(OPEN_POPUPS)) onCollapse();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded, onCollapse]);

  return (
    <div
      ref={ref}
      style={{
        height:
          offset === null
            ? SHEET_MIN_HEIGHT_PX
            : `max(${SHEET_MIN_HEIGHT_PX}px, calc(100dvh - ${offset}px))`,
      }}
    >
      {createPortal(children(mode), host)}
    </div>
  );
};
