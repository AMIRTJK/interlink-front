import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@shared/lib";
import { BLOCK_LABELS, type IPlacement, type TBlock } from "../model";
import { clampPlacement, getFrameId, measureBlock, shiftPlacement } from "./geometry";
import type { useBlockDrag } from "./useBlockDrag";

interface IProps {
  block: TBlock;
  index: number;
  isSelected: boolean;
  isDragging: boolean;
  drag: Pick<ReturnType<typeof useBlockDrag>, "start" | "move" | "end" | "cancel">;
  onSelect: (id: string) => void;
  onPlace: (id: string, placement: IPlacement) => void;
  children: ReactNode;
}

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const STEP_MM = 1;
const BIG_STEP_MM = 5;
/** Погрешность округления размеров, в процентах листа. */
const OVERFLOW_TOLERANCE = 0.3;

/** Блок на листе редактора: выбор, перетаскивание и сдвиг стрелками. */
export const BlockFrame = ({
  block,
  index,
  isSelected,
  isDragging,
  drag,
  onSelect,
  onPlace,
  children,
}: IProps) => {
  const frameRef = useRef<HTMLDivElement>(null);

  // Высоту блока знает только раскладка: длинный текст или загруженная картинка
  // могут вытолкнуть свободный блок за нижний край — тогда поднимаем его.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !block.placement || isDragging) return;
    const observer = new ResizeObserver(() => {
      const metrics = measureBlock(frame, block);
      const { placement } = block;
      if (!metrics || !placement || placement.y === 0) return;
      if (placement.y + metrics.height <= 100 + OVERFLOW_TOLERANCE) return;
      onPlace(block.id, clampPlacement(placement, metrics.height));
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [block, isDragging, onPlace]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(block.id);
      return;
    }
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const metrics = measureBlock(event.currentTarget, block);
    if (!metrics) return;
    const step = event.shiftKey ? BIG_STEP_MM : STEP_MM;
    onPlace(block.id, shiftPlacement(metrics, arrow[0] * step, arrow[1] * step));
    if (!isSelected) onSelect(block.id);
  };

  return (
    <div
      ref={frameRef}
      id={getFrameId(block.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`Блок ${index + 1}: ${BLOCK_LABELS[block.type]}`}
      onClick={() => onSelect(block.id)}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => drag.start(event, block, isSelected)}
      onPointerMove={drag.move}
      onPointerUp={drag.end}
      onPointerCancel={drag.cancel}
      onLostPointerCapture={drag.cancel}
      className={cn(
        "hr-sheet__frame",
        isSelected && "hr-sheet__frame--selected",
        isDragging && "hr-sheet__frame--dragging",
      )}
    >
      {children}
    </div>
  );
};
