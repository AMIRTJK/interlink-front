import { printDocumentPages } from "@entities/correspondence";
import sheetCss from "../../Settings/blanks/sheet/sheet.css?inline";
import documentCss from "../a4-document.css?inline";
import { BASE_FONT_SIZE, PAGE_HEIGHT, PAGE_WIDTH } from "../model";

// Правило document-body.css о высоте пустого абзаца на бланк не рассчитано:
// линия растянулась бы до строки. Нулевой вес :where оставляет силу sheet.css.
const PRINT_CSS = `
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
:where(.hr-sheet) div { min-height: 0; }
${sheetCss}
${documentCss}
.hr-a4-blank { position: absolute; inset: 0; }
.contents { display: contents; }
`;

/** Шрифты портала: бланк набран ими, а у окна печати своих стилей нет. */
const collectFontFaces = () =>
  [...document.styleSheets]
    .flatMap((sheet) => {
      try {
        return [...sheet.cssRules]
          .filter((rule) => rule instanceof CSSFontFaceRule)
          .map(({ cssText }) =>
            cssText.replace(
              /url\("([^"]+)"\)/g,
              (_match, url: string) => `url("${new URL(url, sheet.href ?? document.baseURI).href}")`,
            ),
          );
      } catch {
        // Стили расширений браузера читать запрещено.
        return [];
      }
    })
    .join("\n");

const getBlankHtml = (blank: HTMLElement) => {
  const clone = blank.cloneNode(true) as HTMLElement;
  clone.removeAttribute("style");
  const { fontFamily, lineHeight } = getComputedStyle(blank);
  Object.assign(clone.style, { fontFamily, lineHeight });
  return clone.outerHTML;
};

interface IParams {
  /** Листы с уже разложенным текстом. */
  pages: string[];
  margin: number;
  blank: HTMLElement | null;
}

export const printA4 = ({ pages, margin, blank }: IParams) => {
  const blankHtml = blank ? getBlankHtml(blank) : "";
  printDocumentPages({
    pages: pages.map(
      (html, index) => `${index === 0 ? blankHtml : ""}<div class="hr-a4-doc">${html}</div>`,
    ),
    stamp: null,
    isLandscape: false,
    pageWidth: PAGE_WIDTH,
    pageHeight: PAGE_HEIGHT,
    fontSize: String(BASE_FONT_SIZE),
    marginLeft: margin,
    pagePadV: margin,
    extraCss: (blank ? collectFontFaces() : "") + PRINT_CSS,
  });
};
