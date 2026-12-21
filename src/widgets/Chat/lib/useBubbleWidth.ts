import { useLayoutEffect, useRef, useState } from "react";

/** Следит за шириной пузыря: по ней ограничивается строка реакций под сообщением. */
export const useBubbleWidth = () => {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleWidth, setBubbleWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = bubbleRef.current;
    if (!node) return;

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
  }, []);

  return { bubbleRef, bubbleWidth };
};
