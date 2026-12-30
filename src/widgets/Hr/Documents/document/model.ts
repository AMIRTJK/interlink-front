import type { IDocumentContent } from "../model";

export const PANEL_POSITIONS = ["left", "right", "top", "bottom"] as const;
export type TPanelPosition = (typeof PANEL_POSITIONS)[number];

export const PANEL_POSITION_LABELS: Record<TPanelPosition, string> = {
  left: "Панель слева",
  right: "Панель справа",
  top: "Панель сверху",
  bottom: "Панель снизу",
};

export const DEFAULT_PANEL_POSITION: TPanelPosition = "right";
export const PANEL_POSITION_STORAGE_KEY = "interlink/hrDocumentPanelPosition";
/** Уже этой ширины лист и панель рядом не помещаются. */
export const NARROW_SCREEN_QUERY = "(max-width: 1023px)";

export const EMPTY_CONTENT: IDocumentContent = { html: "", blankId: null, margins: "normal" };

export const CHANGED_ELSEWHERE_TEXT =
  "Документ изменили в другой вкладке. Проверьте свежую версию и повторите действие.";

export const CHIP_CLASS =
  "inline-flex max-w-full shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold";
