import { useRef, useState, type PointerEvent } from "react";
import type { IPlacement, TBlock } from "../model";
import { measureBlock, snapPlacement, type IBlockMetrics } from "./geometry";

/** Меньший сдвиг считаем дрожанием руки при нажатии. */
const DRAG_START_PX = 4;

interface IDrag extends IBlockMetrics {
  blockId: string;
  pointerId: number;
  startX: number;
  startY: number;
  /** За какую точку взяли блок: сдвиг указателя от его угла, в процентах листа. */
  grabX: number;
  grabY: number;
  result: IPlacement | null;
}

export interface IDragPreview {
  blockId: string;
  placement: IPlacement;
}

const toSheetPercent = (sheet: HTMLElement, clientX: number, clientY: number) => {
  const rect = sheet.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 100,
    y: ((clientY - rect.top) / rect.height) * 100,
  };
};

/** Перетаскивание блока мышью и пальцем; в черновик уходит только итог. */
export const useBlockDrag = (onPlace: (id: string, placement: IPlacement) => void) => {
  const dragRef = useRef<IDrag | null>(null);
  const [preview, setPreview] = useState<IDragPreview | null>(null);

  const start = (event: PointerEvent<HTMLElement>, block: TBlock, isSelected: boolean) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.pointerType !== "mouse" && !isSelected) return;
    const metrics = measureBlock(event.currentTarget, block);
    if (!metrics) return;
    const point = toSheetPercent(metrics.sheet, event.clientX, event.clientY);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      ...metrics,
      blockId: block.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      grabX: point.x - metrics.placement.x,
      grabY: point.y - metrics.placement.y,
      result: null,
    };
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const shift = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (!drag.result && shift < DRAG_START_PX) return;
    const point = toSheetPercent(drag.sheet, event.clientX, event.clientY);
    const placement = snapPlacement(
      { ...drag.placement, x: point.x - drag.grabX, y: point.y - drag.grabY },
      drag.height,
    );
    drag.result = placement;
    setPreview({ blockId: drag.blockId, placement });
  };

  const cancel = () => {
    dragRef.current = null;
    setPreview(null);
  };

  const end = () => {
    const drag = dragRef.current;
    if (drag?.result) onPlace(drag.blockId, drag.result);
    cancel();
  };

  return { preview, start, move, end, cancel };
};
