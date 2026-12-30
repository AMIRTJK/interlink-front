import React, {
  useCallback,
  useLayoutEffect,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

import { cleanEditorArtifacts } from "./editorCaret";
import {
  readSelectionOffsets,
  restoreSelectionOffsets,
} from "./editorSelection";
import { syncEditorWhitespace } from "./editorWhitespace";
import { paginateEditorDom } from "./paginateEditorDom";
import { useEditorHistory } from "./useEditorHistory";

import { useActiveFormats } from "./useActiveFormats";
import type { IEditorRefs } from "./model";

interface IParams extends IEditorRefs {
  CONTENT_HEIGHT: number;
  PAGE_STRIDE: number;
  setPageCount: Dispatch<SetStateAction<number>>;
  setEditorContent: Dispatch<SetStateAction<string>>;
  setFontSize: Dispatch<SetStateAction<string>>;
  setShowFontSizeDropdown: (isOpen: boolean) => void;
  setHasLocalEdits: (hasEdits: boolean) => void;
  /** Масштаб показа холста: нужен пагинатору, саму разбивку не меняет. */
  viewScaleRef?: RefObject<number>;
  /** Сколько места снизу первого листа занято (подвал фирменного бланка). */
  firstPageReserve?: number;
  /** Сохранять выделение фрагмента при правках; без него остаётся каретка. */
  keepSelection?: boolean;
}

/**
 * Ядро редактора: чистый HTML холста, пагинация, история изменений, команды
 * форматирования и обработка ввода.
 */
export const useEditorCore = ({
  editorRef,
  paginateEditorRef,
  lastPaginatedHeightRef,
  CONTENT_HEIGHT,
  PAGE_STRIDE,
  setPageCount,
  setEditorContent,
  setFontSize,
  setShowFontSizeDropdown,
  setHasLocalEdits,
  viewScaleRef,
  firstPageReserve = 0,
  keepSelection = false,
}: IParams) => {
  // HTML без служебных артефактов (распорки/разрезы) — для сохранения и превью
  const getCleanEditorHtml = useCallback(() => {
    const el = editorRef.current;
    if (!el) return "<p></p>";
    return cleanEditorArtifacts(el.innerHTML) || "<p></p>";
  }, [editorRef]);

  // Постраничная разбивка редактора: сама раскладка живёт в paginateEditorDom,
  // здесь остаётся геометрия листа и запоминание высоты для страховки на
  // ResizeObserver.
  const paginateEditor = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return 1;
    const selection = keepSelection ? readSelectionOffsets(editor) : null;
    const pages = paginateEditorDom(editor, {
      contentHeight: CONTENT_HEIGHT,
      pageStride: PAGE_STRIDE,
      viewScale: viewScaleRef?.current,
      firstPageReserve,
    });
    if (selection) restoreSelectionOffsets(editor, selection);
    lastPaginatedHeightRef.current = editor.scrollHeight;
    return pages;
  }, [
    CONTENT_HEIGHT,
    PAGE_STRIDE,
    editorRef,
    firstPageReserve,
    keepSelection,
    lastPaginatedHeightRef,
    viewScaleRef,
  ]);

  useLayoutEffect(() => {
    paginateEditorRef.current = paginateEditor;
  }, [paginateEditor, paginateEditorRef]);

  const {
    canUndo,
    canRedo,
    undoEdit,
    redoEdit,
    resetHistory,
    commitHistoryNow,
    runWithoutHistory,
  } = useEditorHistory({
    editorRef,
    paginateEditorRef,
    getCleanEditorHtml,
    setPageCount,
    setEditorContent,
  });

  const { activeFmt, refreshActiveFmt } = useActiveFormats({
    editorRef,
    setFontSize,
  });

  // Команды форматирования тулбара. Нативные undo/redo сюда не ходят —
  // история изменений собственная (undoEdit/redoEdit).
  const execCmd = useCallback(
    (command: string, value?: string) => {
      const editor = editorRef.current;
      // contentEditable=false — режим «только чтение» (подписано / старая
      // версия): команды форматирования заблокированы.
      if (!editor || !editor.isContentEditable) return;
      // Незакоммиченный набор — отдельный шаг истории, форматирование — свой.
      commitHistoryNow();
      editor.focus();
      document.execCommand(command, false, value);
      commitHistoryNow();
      // Тулбар-переключение (bold/список/выравнивание) часто НЕ двигает
      // выделение → событие selectionchange не сработает. Обновляем подсветку
      // кнопок вручную сразу после команды.
      refreshActiveFmt();
    },
    [commitHistoryNow, editorRef, refreshActiveFmt],
  );

  const handleEditorInput = useCallback(
    (e?: React.FormEvent<HTMLDivElement>) => {
    // Подсветка авторов считается по сохранённым версиям и с этого момента
    // отстаёт от холста — прячем её до следующего сохранения.
    setHasLocalEdits(true);

    const native = e?.nativeEvent as InputEvent | undefined;
    const inputType = native?.inputType || "";
    const isParaBoundary =
      inputType === "insertParagraph" || inputType === "insertLineBreak";

    const editor = editorRef.current;
    if (editor) {
      // Документ очищен полностью: браузер оставляет пустые обёртки с прежним
      // оформлением (<strong>, text-align и т.п.), из-за чего новый текст
      // печатается жирным/со старым выравниванием. Сбрасываем к чистому блоку.
      // Важно: пусто == НЕТ символов вообще (length 0), а не «только пробелы».
      // trim() считал пустыми пробел/табуляцию и стирал их — из-за этого Space
      // в пустом редакторе не срабатывал, а Tab+Space «съедал» табуляцию.
      // НО: Enter/Shift+Enter в пустом холсте создаёт вторую пустую строку
      // (<p><br></p>×2) — тоже textContent="", и сброс схлопывал бы её обратно,
      // из-за чего Enter «не работал» на пустом документе. Для вставки абзаца/
      // переноса сброс не делаем.
      const isEmpty =
        !editor.textContent?.length && !editor.querySelector("img,table,hr");
      if (isEmpty && !isParaBoundary && editor.innerHTML !== "<p><br></p>") {
        editor.innerHTML = "<p><br></p>";
        const sel = window.getSelection();
        const range = document.createRange();
        range.setStart(editor.firstChild as Node, 0);
        range.collapse(true);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
    // Ведущий отступ абзаца — в собственной коробке (editorWhitespace): при
    // выключке «по ширине» браузер иначе растягивает набранные пробелы вместе
    // со строкой, и очередной Space уезжает на «табуляторное» расстояние.
    // Во время IME-композиции не трогаем: перестановка курсора её оборвала бы.
    if (!native?.isComposing) syncEditorWhitespace(editor);
    const cleanHtml = getCleanEditorHtml();
    setEditorContent(cleanHtml);

    // Пошаговая отмена: каждое изменение содержимого — отдельный шаг истории.
    // Символ, пробел, табуляция, удаление одного знака, вставка, перевод строки
    // откатываются по одному нажатию Ctrl+Z; склейки набора по паузам или по
    // границам слов нет.
    // Исключение — IME-композиция: её промежуточные состояния не шаги, готовый
    // результат фиксируется по compositionend (см. useEditorHistory).
    if (!native?.isComposing) commitHistoryNow(cleanHtml);
    },
    [commitHistoryNow, editorRef, getCleanEditorHtml, setEditorContent, setHasLocalEdits],
  );

  // После ручной правки DOM (слияние через границу, вставка разрыва) сразу
  // перепагинируем синхронно — не дожидаясь rAF-эффекта — и синхронизируем стейт.
  // Важно: setEditorContent может не измениться (clean-HTML тот же), поэтому
  // одной подписки на editorContent здесь недостаточно.
  const syncEditorAfterDomEdit = useCallback(() => {
    const editor = editorRef.current;
    const selection =
      keepSelection && editor ? readSelectionOffsets(editor) : null;
    syncEditorWhitespace(editor);
    if (selection && editor) restoreSelectionOffsets(editor, selection);
    setPageCount(paginateEditor());
    const cleanHtml = getCleanEditorHtml();
    setEditorContent(cleanHtml);
    // Дискретная правка DOM — сразу отдельный шаг истории изменений.
    commitHistoryNow(cleanHtml);
  }, [
    commitHistoryNow,
    editorRef,
    getCleanEditorHtml,
    keepSelection,
    paginateEditor,
    setEditorContent,
    setPageCount,
  ]);

  const handleFontSize = (size: string) => {
    setShowFontSizeDropdown(false);
    const editor = editorRef.current;
    // Подписанный документ / старая версия — размер шрифта менять нельзя.
    if (!editor || !editor.isContentEditable) return;
    // Набор до смены размера — отдельный шаг истории изменений.
    commitHistoryNow();
    editor.focus();

    // execCommand и доводка полученной разметки — ОДНА правка: промежуточное
    // состояние (xxx-large из-под execCommand) в историю не пишем, иначе первый
    // Ctrl+Z показывал бы «гигантский» текст вместо исходного размера.
    runWithoutHistory(() => {
      document.execCommand("styleWithCSS", false, "true");
      document.execCommand("fontSize", false, "7");
      editor
        .querySelectorAll<HTMLElement>('span[style*="font-size"]')
        .forEach((s) => {
          const fs = s.style.fontSize;
          if (fs === "xxx-large" || fs === "-webkit-xxx-large") {
            s.style.fontSize = `${size}px`;
          }
        });
      // Fallback: некоторые движки вместо span со стилем вставляют <font size="7">
      editor.querySelectorAll<HTMLElement>('font[size="7"]').forEach((f) => {
        const span = document.createElement("span");
        span.style.fontSize = `${size}px`;
        while (f.firstChild) span.appendChild(f.firstChild);
        f.replaceWith(span);
      });
    });

    setFontSize(size);
    // Немедленная перепагинация с новым размером — без ожидания rAF-цепочки.
    syncEditorAfterDomEdit();
    refreshActiveFmt();
  };

  return {
    getCleanEditorHtml,
    paginateEditor,
    canUndo,
    canRedo,
    undoEdit,
    redoEdit,
    resetHistory,
    commitHistoryNow,
    runWithoutHistory,
    activeFmt,
    refreshActiveFmt,
    execCmd,
    handleEditorInput,
    syncEditorAfterDomEdit,
    handleFontSize,
  };
};

export type TEditorCore = ReturnType<typeof useEditorCore>;
