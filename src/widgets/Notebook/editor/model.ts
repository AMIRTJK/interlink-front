export type TBlockType = "p" | "h1" | "h2" | "h3" | "blockquote";
export type TListKind = "bullet" | "number" | "check";
export type TInlineFormat = "bold" | "italic" | "underline" | "strikeThrough";

export interface IFormatState {
  block: TBlockType;
  list: TListKind | null;
  inline: Record<TInlineFormat, boolean>;
  isLink: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

export const EMPTY_FORMAT: IFormatState = {
  block: "p",
  list: null,
  inline: { bold: false, italic: false, underline: false, strikeThrough: false },
  isLink: false,
  canUndo: false,
  canRedo: false,
};

/** Что открыть рядом с элементом текста: правку ссылки или действия с файлом. */
export type TPopoverTarget =
  | {
      kind: "link";
      element: HTMLAnchorElement | null;
      url: string;
      /** Выделения нет, и текст новой ссылки спрашиваем отдельно. */
      isTextNeeded: boolean;
      rect: DOMRect;
      shouldFocus: boolean;
    }
  | {
      kind: "attachment";
      element: HTMLElement;
      id: string;
      name: string;
      rect: DOMRect;
      shouldFocus: boolean;
    };

export const LIST_SELECTOR = "ul, ol";
export const BLOCK_SELECTOR = "p, h1, h2, h3, blockquote, li";
export const ATTACHMENT_SELECTOR = "[data-attachment-id]";
/** Ширина поля с флажком слева от пункта чек-листа, как в editor.css. */
export const CHECKBOX_GUTTER_PX = 30;
