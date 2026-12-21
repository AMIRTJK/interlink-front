import type { CSSProperties } from "react";

export interface IPreviewStamp {
  pageIndex: number;
  x: number;
  y: number;
  width: string;
  html?: string;
}

export const PAGE_PAD_H = 80;
export const PAGE_PAD_V = 72;
export const PAGE_GAP = 32;
// ВАЖНО: должно совпадать с className холста редактора в
// CreateInternalCorrespondence (таблицы, рамки, отступы), иначе предпросмотр
// будет отличаться от того, что видно в редакторе.
export const CONTENT_CLASS =
  "doc-preview-content max-w-full [&_*]:max-w-full [&_*]:!whitespace-pre-wrap [&_*]:break-words [&_img]:h-auto [&_table]:w-full [&_table]:table-auto [&_table]:border-collapse [&_td]:break-words [&_td]:align-top [&_td]:border [&_td]:border-slate-300 [&_td]:px-2 [&_td]:py-1 [&_th]:break-words [&_th]:align-top [&_th]:border [&_th]:border-slate-300 [&_th]:px-2 [&_th]:py-1";

export const contentStyle = (fontSize: number): CSSProperties => ({
  fontFamily: "Times New Roman, serif",
  fontSize,
  lineHeight: "1.8",
  color: "#1e293b",
  maxWidth: "100%",
  overflowWrap: "break-word",
  wordBreak: "break-word",
  whiteSpace: "pre-wrap",
});

export const ATOMIC = new Set(["TABLE", "IMG", "FIGURE", "SVG", "VIDEO", "CANVAS"]);

export const BLOCK_TAGS = new Set([
  "DIV",
  "P",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "UL",
  "OL",
  "LI",
  "TABLE",
  "BLOCKQUOTE",
  "PRE",
  "FIGURE",
  "HR",
  "SECTION",
  "ARTICLE",
  "HEADER",
  "FOOTER",
  "ASIDE",
  "NAV",
  "TR",
  "THEAD",
  "TBODY",
]);

export const PREVIEW_SCROLL_CSS = `
    .preview-scroll { scrollbar-width: thin; scrollbar-color: rgba(148,163,184,0.5) transparent; }
    .preview-scroll::-webkit-scrollbar { width: 12px; height: 12px; }
    .preview-scroll::-webkit-scrollbar-track { background: transparent; }
    .preview-scroll::-webkit-scrollbar-thumb {
      background-color: rgba(148,163,184,0.45);
      border-radius: 9999px;
      border: 3px solid transparent;
      background-clip: content-box;
    }
    .preview-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(203,213,225,0.75); background-clip: content-box; }
    .preview-scroll::-webkit-scrollbar-corner { background: transparent; }
`;
