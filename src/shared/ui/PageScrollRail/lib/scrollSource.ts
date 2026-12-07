import { APP_ROOT_ID } from "../model";

/**
 * Откуда рельс берёт прокрутку: окно или собственный контейнер экрана.
 * Экраны с внутренней прокруткой (h-screen + overflow-y-auto) окно не
 * двигают, поэтому рельсу нужен общий интерфейс для обоих случаев.
 */
export interface IScrollSource {
  eventTarget: EventTarget;
  getScrollTop: () => number;
  getViewportHeight: () => number;
  getContentHeight: () => number;
  scrollTo: (options: ScrollToOptions) => void;
  /** Элемент, чьи дети меняют высоту контента. */
  contentRoot: HTMLElement;
}

export const createWindowSource = (): IScrollSource | null => {
  const appRoot = document.getElementById(APP_ROOT_ID);
  if (!appRoot) return null;
  const doc = document.documentElement;
  return {
    eventTarget: window,
    getScrollTop: () => window.scrollY,
    getViewportHeight: () => window.innerHeight,
    getContentHeight: () => doc.scrollHeight,
    scrollTo: (options) => window.scrollTo(options),
    contentRoot: appRoot,
  };
};

export const createElementSource = (element: HTMLElement): IScrollSource => ({
  eventTarget: element,
  getScrollTop: () => element.scrollTop,
  getViewportHeight: () => element.clientHeight,
  getContentHeight: () => element.scrollHeight,
  scrollTo: (options) => element.scrollTo(options),
  contentRoot: element,
});
