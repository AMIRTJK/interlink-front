import { useEffect } from "react";
import dayjs from "dayjs";

const PRINT_CLASS = "hr-analytics-print";

/**
 * На время печати включает правила `print.css`. Класс нужен, чтобы они не
 * задели печать документов в других модулях, а `beforeprint` вместо обёртки
 * вокруг `print()` — чтобы Ctrl+P давал тот же результат, что и кнопка.
 */
export const usePrintMode = () => {
  useEffect(() => {
    const root = document.documentElement;
    let originalTitle: string | null = null;

    const handleBeforePrint = () => {
      root.classList.add(PRINT_CLASS);
      // Заголовок страницы браузер предлагает как имя PDF-файла.
      originalTitle ??= document.title;
      document.title = `Аналитика персонала ${dayjs().format("DD.MM.YYYY")}`;
    };
    const handleAfterPrint = () => {
      root.classList.remove(PRINT_CLASS);
      if (originalTitle !== null) document.title = originalTitle;
      originalTitle = null;
    };

    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
      handleAfterPrint();
    };
  }, []);
};
