import { useEffect, useState } from "react";

/**
 * Окно монтируется уже открытым, а CSS-переход запускается только при смене
 * класса после первой отрисовки. Поэтому первый кадр рисуем закрытым.
 */
export const useOpenAfterMount = (isOpen: boolean) => {
  const [isPainted, setIsPainted] = useState(false);

  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setIsPainted(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return isPainted && isOpen;
};
