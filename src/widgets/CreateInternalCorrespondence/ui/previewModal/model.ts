export interface IPreviewStamp {
  pageIndex: number;
  x: number;
  y: number;
  width: string;
  html?: string;
}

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
