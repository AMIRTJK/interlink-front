import { AUTOSPLIT_ATTR, SPACER_ATTR } from "./constants";
import { removeSpacerSafely } from "./editorCaret";

/**
 * Собирает абзацы, списки и таблицы, разрезанные по листам, обратно и убирает
 * распорки. Нужно перед правкой целого абзаца: стиль, применённый только к
 * хвосту на следующем листе, пропал бы при склейке — выигрывает первый кусок.
 * Листы заново раскладывает пагинация после правки. Возвращает true, если DOM
 * изменён; выделение восстанавливает вызывающий код (holdSelection).
 */
export const mergePageFragments = (editor: HTMLElement): boolean => {
  const spacers = editor.querySelectorAll(`[${SPACER_ATTR}]`);
  spacers.forEach((spacer) => removeSpacerSafely(spacer));

  const heads = new Map<string, HTMLElement>();
  const pieces = editor.querySelectorAll<HTMLElement>(`[${AUTOSPLIT_ATTR}]`);
  pieces.forEach((piece) => {
    const group = piece.getAttribute(AUTOSPLIT_ATTR) ?? "";
    piece.removeAttribute(AUTOSPLIT_ATTR);
    const head = heads.get(group);
    if (!head) {
      heads.set(group, piece);
      return;
    }
    // Соседние текстовые узлы не склеиваем: на них держится выделение.
    head.append(...piece.childNodes);
    piece.remove();
  });

  return spacers.length > 0 || pieces.length > 0;
};
