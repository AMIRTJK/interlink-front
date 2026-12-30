import { DEFAULT_PARAGRAPH_FORMAT, type IParagraphFormat } from "@entities/correspondence";
import type { IDocumentContent, TPageMargins } from "../Documents/model";

/** Лист 210 × 297 мм при 96 точках на дюйм. */
export const PAGE_WIDTH = 794;
export const PAGE_HEIGHT = 1122;
export const PAGE_GAP = 24;
export const PAGE_STRIDE = PAGE_HEIGHT + PAGE_GAP;

/** Поля со всех сторон: 1,27 см, 2 см и 3 см. */
export const MARGIN_PX: Record<TPageMargins, number> = { narrow: 48, normal: 76, wide: 113 };

export const MARGIN_LABELS: Record<TPageMargins, string> = {
  narrow: "Поля: узкие",
  normal: "Поля: обычные",
  wide: "Поля: широкие",
};

/** 12 пт: обычный кегль кадрового документа. Те же числа — в a4-document.css. */
export const BASE_FONT_SIZE = 16;
export const BASE_LINE_HEIGHT = 1.5;
export const TEXT_COLOR = "#1e293b";

export const EMPTY_HTML = "<p><br></p>";

export const DOCUMENT_PARAGRAPH: IParagraphFormat = {
  ...DEFAULT_PARAGRAPH_FORMAT,
  lineMode: "onehalf",
  lineValue: BASE_LINE_HEIGHT,
};

export type TBlockStyle = "body" | "1" | "2" | "3";

export interface IMenuOption<T extends string> {
  value: T;
  label: string;
  /** Как пункт выглядит в списке: шрифт, размер. */
  className?: string;
  fontFamily?: string;
}

export const BLOCK_STYLES: readonly IMenuOption<TBlockStyle>[] = [
  { value: "body", label: "Обычный" },
  { value: "1", label: "Заголовок 1", className: "text-lg font-bold" },
  { value: "2", label: "Заголовок 2", className: "text-base font-bold" },
  { value: "3", label: "Заголовок 3", className: "text-sm font-bold" },
];

/** Только шрифты, которые есть в системе: внешние портал не загружает. */
export const FONT_OPTIONS: readonly IMenuOption<string>[] = [
  "Times New Roman",
  "Arial",
  "Calibri",
  "Georgia",
  "Tahoma",
  "Verdana",
  "Courier New",
].map((name) => ({ value: name, label: name, fontFamily: name }));

export const FONT_SIZE_OPTIONS: readonly IMenuOption<string>[] = [
  "8", "9", "10", "11", "12", "13", "14", "16", "18", "20", "24", "28", "36",
].map((size) => ({ value: size, label: size }));

export const LINE_HEIGHT_OPTIONS: readonly IMenuOption<string>[] = [
  { value: "1", label: "1,0" },
  { value: "1.15", label: "1,15" },
  { value: "1.5", label: "1,5" },
  { value: "2", label: "2,0" },
  { value: "2.5", label: "2,5" },
];

export interface IColorOption {
  value: string;
  label: string;
}

/** Цвета документа, а не портала: от темы оформления они не зависят. */
export const TEXT_COLORS: readonly IColorOption[] = [
  { value: "#000000", label: "Чёрный" },
  { value: "#64748b", label: "Серый" },
  { value: "#c62828", label: "Красный" },
  { value: "#d9580d", label: "Оранжевый" },
  { value: "#2e7d32", label: "Зелёный" },
  { value: "#1565c0", label: "Синий" },
  { value: "#6a1b9a", label: "Фиолетовый" },
];

export const HIGHLIGHT_COLORS: readonly IColorOption[] = [
  { value: "#fef08a", label: "Жёлтый" },
  { value: "#bbf7d0", label: "Зелёный" },
  { value: "#bae6fd", label: "Голубой" },
  { value: "#fbcfe8", label: "Розовый" },
  { value: "#fed7aa", label: "Оранжевый" },
  { value: "#e2e8f0", label: "Серый" },
];

export const ZOOM_STEPS = ["50", "75", "100", "125", "150"] as const;
export type TZoom = (typeof ZOOM_STEPS)[number] | "fit";
export const ZOOM_OPTIONS: { value: TZoom; label: string }[] = [
  ...ZOOM_STEPS.map((value) => ({ value, label: `${value}%` })),
  { value: "fit", label: "По ширине" },
];
export const MIN_SCALE = 0.3;
export const MAX_SCALE = 1.5;

/** Шаг кнопок отступа, как в Word. */
export const INDENT_STEP_CM = 1.25;
export const INDENT_MAX_CM = 10;

export interface IA4EditorHandle {
  getContent: () => IDocumentContent;
  /** Заменить содержимое; текст возвращается отменой. */
  setContent: (content: IDocumentContent) => void;
  /** Вернуться к последнему сохранённому. */
  reset: () => void;
  /** Сохранено именно это содержимое: пока шла запись, текст могли дописать. */
  markSaved: (content: IDocumentContent) => void;
  print: () => void;
}
