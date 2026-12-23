import {
  Bold,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Strikethrough,
  Underline,
  type LucideIcon,
} from "lucide-react";
import type { TBlockType, TInlineFormat, TListKind } from "../../editor/model";

interface IToolbarItem<TKey> {
  key: TKey;
  label: string;
  hint: string;
  Icon: LucideIcon;
}

export const BLOCK_LABELS: Record<TBlockType, string> = {
  p: "Обычный текст",
  h1: "Заголовок 1",
  h2: "Заголовок 2",
  h3: "Заголовок 3",
  blockquote: "Выноска",
};

export const BLOCK_TYPES: readonly TBlockType[] = ["p", "h1", "h2", "h3", "blockquote"];

export const INLINE_ITEMS: readonly IToolbarItem<TInlineFormat>[] = [
  { key: "bold", label: "Полужирный", hint: "Полужирный (Ctrl+B)", Icon: Bold },
  { key: "italic", label: "Курсив", hint: "Курсив (Ctrl+I)", Icon: Italic },
  { key: "underline", label: "Подчёркнутый", hint: "Подчёркнутый (Ctrl+U)", Icon: Underline },
  { key: "strikeThrough", label: "Зачёркнутый", hint: "Зачёркнутый", Icon: Strikethrough },
];

export const LIST_ITEMS: readonly IToolbarItem<TListKind>[] = [
  { key: "bullet", label: "Маркированный список", hint: "Маркированный список", Icon: List },
  { key: "number", label: "Нумерованный список", hint: "Нумерованный список", Icon: ListOrdered },
  {
    key: "check",
    label: "Чек-лист",
    hint: "Чек-лист. Отметить пункт под курсором: Ctrl+Enter",
    Icon: ListTodo,
  },
];

export const TOOLBAR_TEXTS = {
  toolbar: "Оформление текста",
  undo: "Отменить",
  undoHint: "Отменить (Ctrl+Z)",
  redo: "Вернуть",
  redoHint: "Вернуть (Ctrl+Y)",
  block: "Стиль абзаца",
  link: "Ссылка",
  linkHint: "Ссылка (Ctrl+K)",
  attach: "Прикрепить файл",
} as const;
