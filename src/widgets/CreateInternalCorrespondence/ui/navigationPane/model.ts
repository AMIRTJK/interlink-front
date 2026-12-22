import { STAMP_ATTR } from "@entities/correspondence";
import { SPACER_ATTR, PAGE_BREAK_ATTR } from "../../lib/constants";

export type PaneTab = "headings" | "pages" | "results";

// Служебные узлы разбивки и штамп ЭЦП в навигацию не попадают: это не текст
// документа, а разметка пагинатора.
export const SERVICE_SELECTOR = `[${SPACER_ATTR}],[${PAGE_BREAK_ATTR}],[${STAMP_ATTR}]`;
export const HEADING_SELECTOR = "h1,h2,h3,h4,h5,h6";

// Сколько символов контекста показываем вокруг совпадения в списке результатов
export const SNIPPET_PAD = 34;

export type HeadingEntry = { el: HTMLElement; level: number; text: string };
export type HeadingItem = { index: number; level: number; text: string; top: number };
export type SearchHit = { before: string; match: string; after: string; page: number };
