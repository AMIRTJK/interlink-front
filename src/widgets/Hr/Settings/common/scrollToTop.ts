/** Ref-колбэк корня экрана: новый экран открывается сверху, а не на прокрутке прежнего. */
export const scrollToTop = (node: HTMLElement | null) => {
  node?.scrollIntoView({ block: "start" });
};
