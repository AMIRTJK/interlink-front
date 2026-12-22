import { useLayoutEffect, useRef, useState } from "react";

/**
 * Следит за шириной пузыря: по ней ограничивается строка реакций под сообщением.
 * Без реакций и веток ширина никому не нужна, а замер — это лишний рендер и
 * наблюдатель на каждое сообщение ленты, поэтому он включается по `isEnabled`.
 */
export const useBubbleWidth = (isEnabled: boolean) => {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleWidth, setBubbleWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = bubbleRef.current;
    if (!node || !isEnabled) return;

    const updateWidth = () => {
      if (node.offsetWidth > 0) {
        setBubbleWidth(node.offsetWidth);
      }
    };

    updateWidth();

    const ro = new ResizeObserver(() => {
      updateWidth();
    });
    ro.observe(node);

    return () => ro.disconnect();
  }, [isEnabled]);

  return { bubbleRef, bubbleWidth };
};
