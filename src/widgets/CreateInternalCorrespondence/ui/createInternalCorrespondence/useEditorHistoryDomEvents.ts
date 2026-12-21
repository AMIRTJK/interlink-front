import { useEffect, type RefObject } from "react";

import { getCaretCharOffset } from "./editorCaret";

interface IParams {
  editorRef: RefObject<HTMLDivElement | null>;
  suppressHistoryRef: RefObject<boolean>;
  caretBeforeEditRef: RefObject<number | null>;
  undoEdit: () => void;
  redoEdit: () => void;
  commitHistoryNow: (cleanHtml?: string) => void;
}

export const useEditorHistoryDomEvents = ({
  editorRef,
  suppressHistoryRef,
  caretBeforeEditRef,
  undoEdit,
  redoEdit,
  commitHistoryNow,
}: IParams) => {
  // Каретка «до правки»: keydown в фазе перехвата опережает и React-обработчики
  // клавиш (Tab, Backspace на границе страниц), и правку DOM браузером;
  // beforeinput закрывает ввод без клавиатуры — вставку, drag&drop, диктовку.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const noteCaretBeforeEdit = () => {
      if (suppressHistoryRef.current) return;
      caretBeforeEditRef.current = getCaretCharOffset(editor)?.offset ?? null;
    };
    editor.addEventListener("keydown", noteCaretBeforeEdit, true);
    editor.addEventListener("beforeinput", noteCaretBeforeEdit, true);
    return () => {
      editor.removeEventListener("keydown", noteCaretBeforeEdit, true);
      editor.removeEventListener("beforeinput", noteCaretBeforeEdit, true);
    };
  }, [editorRef, caretBeforeEditRef, suppressHistoryRef]);

  // Перехват отмены из контекстного меню браузера / меню «Правка»: нативный
  // стек не используется, вместо него — наша история. Плюс IME: промежуточные
  // состояния композиции в историю не пишутся (шагами были бы «полусимволы»),
  // готовый результат фиксируется по compositionend.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const onBeforeInput = (e: Event) => {
      const inputType = (e as InputEvent).inputType;
      if (inputType === "historyUndo") {
        e.preventDefault();
        undoEdit();
      } else if (inputType === "historyRedo") {
        e.preventDefault();
        redoEdit();
      }
    };
    const onCompositionEnd = () => commitHistoryNow();
    editor.addEventListener("beforeinput", onBeforeInput);
    editor.addEventListener("compositionend", onCompositionEnd);
    return () => {
      editor.removeEventListener("beforeinput", onBeforeInput);
      editor.removeEventListener("compositionend", onCompositionEnd);
    };
  }, [editorRef, undoEdit, redoEdit, commitHistoryNow]);
};
