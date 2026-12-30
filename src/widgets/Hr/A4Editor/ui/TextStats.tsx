import { useDeferredValue } from "react";
import { countText } from "../lib/html";

/** Подсчёт отложен: на длинном документе он не должен тормозить набор. */
export const TextStats = ({ html, pageCount }: { html: string; pageCount: number }) => {
  const { words, characters } = countText(useDeferredValue(html));
  return (
    <p className="px-3 pb-4 text-center text-xs tabular-nums text-slate-600 sm:px-6 dark:text-slate-300">
      Страниц: {pageCount} · Слов: {words.toLocaleString("ru-RU")} · Знаков:{" "}
      {characters.toLocaleString("ru-RU")}
    </p>
  );
};
