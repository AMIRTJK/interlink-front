import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { TBlock } from "../model";
import { getFrameId, measureBlocks, type TBlockRects } from "./geometry";

const isSameRects = (a: TBlockRects, b: TBlockRects) => JSON.stringify(a) === JSON.stringify(b);

/** Настоящая раскладка блоков: зависит от шрифтов, картинок и переносов строк. */
export const useBlockRects = (blocks: TBlock[]) => {
  const [rects, setRects] = useState<TBlockRects>({});

  // Наблюдатель срабатывает сразу после подписки, поэтому сдвиг блока без
  // изменения размера тоже попадает в замер: на новые блоки подписка новая.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const next = measureBlocks(blocks);
      // Синхронно, до отрисовки кадра: иначе метки отстают от блока под указателем.
      flushSync(() => setRects((prev) => (isSameRects(prev, next) ? prev : next)));
    });
    for (const { id } of blocks) {
      const frame = document.getElementById(getFrameId(id));
      if (frame) observer.observe(frame);
    }
    return () => observer.disconnect();
  }, [blocks]);

  return rects;
};
