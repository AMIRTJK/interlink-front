import { cn } from "@shared/lib";

const HOST = "text-slate-800 dark:text-slate-100";
/** Без тени: контейнер вкладки обрезает её по краям листа. */
const INLINE =
  "h-full overflow-hidden rounded-3xl bg-white/40 dark:bg-th-raised/90 ui-glass";
/** Без стекла: под полным экраном остаётся страница портала, и она просвечивала бы. */
const EXPANDED = "fixed inset-0 z-[900] bg-white dark:bg-th-base";
const KEEP_SCROLL = "[data-keep-scroll]";

export const createSheetHost = (): HTMLDivElement => document.createElement("div");

/**
 * Переносит лист между страницей и `document.body`. Двигаем готовый DOM, а не
 * отрисовываем заново: у редактора сохраняются отмена и несохранённый текст.
 */
export const placeSheetHost = (host: HTMLElement, slot: HTMLElement, isExpanded: boolean) => {
  const target = isExpanded ? document.body : slot;
  host.className = cn(HOST, isExpanded ? EXPANDED : INLINE);
  if (host.parentElement === target) return;

  // Перенос сбрасывает прокрутку и фокус, возвращаем их сами.
  const scrolled = [...host.querySelectorAll(KEEP_SCROLL)].map(
    (element) => [element, element.scrollTop] as const,
  );
  const focused = document.activeElement;
  target.append(host);
  scrolled.forEach(([element, top]) => {
    element.scrollTop = top;
  });
  if (focused instanceof HTMLElement && host.contains(focused)) {
    focused.focus({ preventScroll: true });
  }
};
