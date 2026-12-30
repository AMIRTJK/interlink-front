import { useCallback } from "react";

/**
 * Ref для картинки или рамки просмотра: ссылка на содержимое живёт столько же,
 * сколько сам элемент. `mime` задаём сами: тип из файла браузер исполнил бы как есть.
 */
export const useObjectUrlRef = (blob: Blob, mime: string) =>
  // useCallback нужен по смыслу: новая функция перезагрузила бы просмотр.
  useCallback(
    (node: HTMLImageElement | HTMLIFrameElement | null) => {
      if (!node) return undefined;
      const url = URL.createObjectURL(new Blob([blob], { type: mime }));
      node.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [blob, mime],
  );
