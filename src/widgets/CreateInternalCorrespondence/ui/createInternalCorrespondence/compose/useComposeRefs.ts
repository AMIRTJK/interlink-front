import { useRef } from "react";

/** DOM-узлы экрана и служебные метки, общие для хуков редактора. */
export const useComposeRefs = () => {
  const composeAppliedRef = useRef(false);
  // Выбирал ли пользователь версию для правой колонки сам. Пока нет — режим
  // сравнения подставляет предыдущую версию.
  const hasPickedCompareVersionRef = useRef(false);
  const stampRef = useRef<HTMLDivElement>(null);
  const pageCanvasRef = useRef<HTMLDivElement>(null);
  const rootScrollRef = useRef<HTMLDivElement>(null);
  const originalCanvasWrapRef = useRef<HTMLDivElement>(null);
  const navPaneWrapRef = useRef<HTMLDivElement>(null);

  // Обёртка боковых панелей (История версий / Входящие письма / Согласующие /
  // Подписывающий). Прижимаем её к верху видимой области при прокрутке, чтобы
  // вкладки и раскрытая панель были доступны на любой странице документа.
  const panelsGroupRef = useRef<HTMLDivElement>(null);
  // Липкая шапка редактора: тулбар форматирования + панель разделов +
  // пагинация входящего письма. Нужна её высота, чтобы прижимать боковые
  // панели под неё, а не под самый верх экрана.
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wordInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const paginateEditorRef = useRef<(() => number) | null>(null);
  // Высота содержимого редактора после последней пагинации. Нужна страховке на
  // ResizeObserver, чтобы отличать собственные правки пагинатора (высота уже
  // учтена) от внешних изменений (картинка загрузилась, innerHTML заменили).
  const lastPaginatedHeightRef = useRef(0);

  return {
    composeAppliedRef,
    hasPickedCompareVersionRef,
    stampRef,
    pageCanvasRef,
    rootScrollRef,
    originalCanvasWrapRef,
    navPaneWrapRef,
    panelsGroupRef,
    stickyHeaderRef,
    fileInputRef,
    wordInputRef,
    editorRef,
    paginateEditorRef,
    lastPaginatedHeightRef,
  };
};

export type TComposeRefs = ReturnType<typeof useComposeRefs>;
