import { useEffect, useLayoutEffect } from "react";

import type { IEditorRefs } from "./model";

interface IParams extends IEditorRefs {
  paginateEditor: () => number;
  editorContent: string;
  pageCount: number;
  setPageCount: (count: number) => void;
  orientation: string;
  marginLeft: number;
  marginRight: number;
  /** Сколько места сверху первого листа занято до текста (фирменный бланк). */
  firstPageOffset?: number;
}

/** Перепагинация холста на изменения содержимого, раскладки и высоты. */
export const useEditorPagination = ({
  editorRef,
  paginateEditorRef,
  lastPaginatedHeightRef,
  paginateEditor,
  editorContent,
  pageCount,
  setPageCount,
  orientation,
  marginLeft,
  marginRight,
  firstPageOffset = 0,
}: IParams) => {
  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const updatePageCount = () => {
      const nextPageCount = paginateEditor();
      if (nextPageCount !== pageCount) {
        setPageCount(nextPageCount);
      }
    };

    // Неисполненный кадр отменяем при каждом новом изменении: при быстрых
    // последовательных вставках/вводе выполняется одна актуальная пагинация,
    // а не очередь устаревших друг за другом.
    const raf = window.requestAnimationFrame(updatePageCount);
    return () => window.cancelAnimationFrame(raf);
  }, [
    editorContent,
    orientation,
    pageCount,
    paginateEditor,
    marginLeft,
    marginRight,
    firstPageOffset,
    editorRef,
    setPageCount,
  ]);

  // Страховка от «пропущенной» пагинации: если высота содержимого изменилась
  // мимо наших обработчиков (загрузилась картинка из Word, внешняя замена
  // innerHTML без изменения стейта, поздний шрифт), а перепагинация не
  // запускалась — текст лёг бы в зазор между листами. Собственные правки
  // пагинатора цикл не создают: после его прохода высота записана в
  // lastPaginatedHeightRef и совпадает с наблюдаемой.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      if (editor.scrollHeight === lastPaginatedHeightRef.current) return;
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        if (editor.scrollHeight === lastPaginatedHeightRef.current) return;
        if (paginateEditorRef.current) {
          setPageCount(paginateEditorRef.current());
        }
      });
    });
    ro.observe(editor);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [editorRef, lastPaginatedHeightRef, paginateEditorRef, setPageCount]);
};
