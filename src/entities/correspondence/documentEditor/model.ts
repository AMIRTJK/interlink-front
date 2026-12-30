import type { RefObject } from "react";

/** Узел холста и служебные метки, общие для хуков редактора. */
export interface IEditorRefs {
  editorRef: RefObject<HTMLDivElement | null>;
  paginateEditorRef: RefObject<(() => number) | null>;
  // Высота содержимого после последней пагинации: по ней страховка на
  // ResizeObserver отличает правки пагинатора от внешних изменений.
  lastPaginatedHeightRef: RefObject<number>;
}
