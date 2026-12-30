// Тот же файл, что подключает приложение (app/styles/global.css). В iframe
// печати нет ни preflight Tailwind, ни утилитарных классов холста, поэтому
// оформление тела документа приезжает сюда целиком — иначе браузер добавит
// свои поля абзацам и заголовкам и напечатанный текст съедет.
import documentBodyCss from "@shared/styles/document-body.css?inline";

export interface IPrintStampInfo {
  pageIndex: number;
  x: number;
  y: number;
  width: string;
  html: string;
}

interface IPageCssParams {
  isLandscape: boolean;
  pageWidth: number;
  pageHeight: number;
  fontSize: string;
}

// Стили листа печати. Оформление ТЕЛА документа целиком берётся из общего
// document-body.css (см. импорт выше) — здесь остаётся только геометрия листа
// и зеркало утилитарных классов холста, которых в iframe нет.
export const buildPrintPageCss = ({
  isLandscape,
  pageWidth,
  pageHeight,
  fontSize,
}: IPageCssParams) => {
  const pageW = isLandscape ? pageHeight : pageWidth;
  const pageH = isLandscape ? pageWidth : pageHeight;
  return `
  ${documentBodyCss}
  @page { size: A4 ${isLandscape ? "landscape" : "portrait"}; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Times New Roman", serif; font-size: ${fontSize}px; line-height: 1.8; color: #1e293b; }
  /* Лист печати = холст редактора 1-в-1 (96 DPI). Блоки внутри спозиционированы
     абсолютно по их реальным координатам из редактора. */
  .page {
    position: relative;
    width: ${pageW}px; height: ${pageH}px;
    overflow: hidden;
    break-after: page; page-break-after: always;
  }
  .page:last-child { break-after: auto; page-break-after: auto; }
  .page * { max-width: 100%; white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word; }
  .page div[data-signature-stamp] * { white-space: normal; }
  img { max-width: 100%; height: auto; }
  table { width: 100%; table-layout: auto; border-collapse: collapse; }
  td, th { border: 1px solid #cbd5e1; padding: 4px 8px; vertical-align: top; word-break: break-word; }
  [data-page-spacer] { display: none !important; }`;
};

interface IPrintParams extends IPageCssParams {
  pages: string[];
  stamp: IPrintStampInfo | null;
  marginLeft: number;
  pagePadV: number;
  /** Стили документа сверх общих: заголовки, фирменный бланк, свои шрифты. */
  extraCss?: string;
}

// Печать через скрытый iframe: собственный документ не трогаем, стили страницы
// живут только внутри него.
export const printDocumentPages = ({
  pages,
  stamp,
  marginLeft,
  pagePadV,
  extraCss = "",
  ...cssParams
}: IPrintParams) => {
  const pagesHtml = pages
    .map((html, idx) => {
      const stampHtml =
        stamp && stamp.pageIndex === idx
          ? `<div style="position:absolute;left:${marginLeft + stamp.x}px;top:${pagePadV + stamp.y}px;width:${stamp.width};overflow:hidden;pointer-events:none;">${stamp.html}</div>`
          : "";
      return `<div class="page doc-preview-content">${html}${stampHtml}</div>`;
    })
    .join("");

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = iframe.contentWindow?.document;
  if (!win || !doc) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<title></title>
<style>${buildPrintPageCss(cssParams)}${extraCss}</style>
</head>
<body>${pagesHtml}</body>
</html>`);
  doc.close();

  const openPrintDialog = () => {
    win.focus();
    win.print();
    setTimeout(() => iframe.remove(), 1000);
  };
  const triggerPrint = () => {
    // Свои стили могут подключать шрифт: без ожидания лист ушёл бы в печать
    // запасным, и строки бланка перенеслись бы иначе, чем на экране.
    if (extraCss) void doc.fonts.ready.then(openPrintDialog);
    else openPrintDialog();
  };
  if (doc.readyState === "complete") {
    setTimeout(triggerPrint, 300);
  } else {
    win.onload = () => setTimeout(triggerPrint, 300);
  }
};
