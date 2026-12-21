export const HIGHLIGHT_ALL = "icc-search";
export const HIGHLIGHT_ACTIVE = "icc-search-active";

// CSS Custom Highlight API есть не везде (нужен Chrome 105+/Safari 17.2+).
// Достаём его через узкий шим: без него панель просто работает без подсветки.
type HighlightRegistry = {
  set: (name: string, highlight: unknown) => void;
  delete: (name: string) => void;
};
const ensureHighlightStyles = (): void => {
  if (typeof document === "undefined") return;
  if (document.getElementById("icc-search-styles")) return;
  const style = document.createElement("style");
  style.id = "icc-search-styles";
  style.textContent = `
    ::highlight(icc-search) {
      background-color: #fef08a;
      color: inherit;
    }
    ::highlight(icc-search-active) {
      background-color: #fb923c;
      color: #1e293b;
    }
  `;
  document.head.appendChild(style);
};

export const highlightApi = (): {
  registry: HighlightRegistry;
  create: (ranges: Range[]) => unknown;
} | null => {
  const g = window as unknown as {
    CSS?: { highlights?: HighlightRegistry };
    Highlight?: new (...ranges: Range[]) => unknown;
  };
  if (!g.CSS?.highlights || !g.Highlight) return null;
  ensureHighlightStyles();
  const Ctor = g.Highlight;
  return {
    registry: g.CSS.highlights,
    create: (ranges: Range[]) => new Ctor(...ranges),
  };
};
