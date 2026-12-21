import { useCallback, useMemo, useState } from "react";

import { toast, tokenControl } from "@shared/lib";

import type { PageOrientation } from "../../../types";
import {
  DEFAULT_DOC_LAYOUT,
  RULER_MIN_CONTENT,
  RULER_MIN_MARGIN,
  hasDefaultRulerMargins,
  pageWidthForOrientation,
  type DocLayout,
} from "../docLayout";

/**
 * Раскладка листа: ориентация, поля линейки, переключатели «Вида» (линейка,
 * сетка, область навигации) и производная геометрия страницы.
 */
export const usePageLayout = () => {
  const [orientation, setOrientation] = useState<PageOrientation>(
    DEFAULT_DOC_LAYOUT.orientation,
  );
  // Показ сантиметровой линейки над листом (переключатель в панели редактора).
  // По умолчанию выключена, но выбор пользователя запоминается между сессиями,
  // поэтому включённая линейка переживает перезагрузку страницы.
  const [rulerEnabled, setRulerEnabled] = useState<boolean>(() =>
    tokenControl.getEditorRulerEnabled(),
  );
  const toggleRuler = useCallback((enabled: boolean) => {
    setRulerEnabled(enabled);
    tokenControl.setEditorRulerEnabled(enabled);
  }, []);
  // Показ сетки — тоже настройка приложения (в Word это галочка на вкладке
  // «Вид», а не свойство документа), поэтому запоминаем так же, как линейку.
  const [gridEnabled, setGridEnabled] = useState<boolean>(() =>
    tokenControl.getEditorGridEnabled(),
  );
  const toggleGrid = useCallback((enabled: boolean) => {
    setGridEnabled(enabled);
    tokenControl.setEditorGridEnabled(enabled);
  }, []);
  // Область навигации — тоже галочка вкладки «Вид» в Word, запоминаем так же.
  const [navPaneEnabled, setNavPaneEnabled] = useState<boolean>(() =>
    tokenControl.getEditorNavPaneEnabled(),
  );
  const toggleNavPane = useCallback((enabled: boolean) => {
    setNavPaneEnabled(enabled);
    tokenControl.setEditorNavPaneEnabled(enabled);
  }, []);
  // Поля страницы (px) — регулируются перетаскиванием маркеров линейки. Задают
  // ширину колонки набора, поэтому влияют на перенос текста, пагинацию и печать.
  const [marginLeft, setMarginLeft] = useState(DEFAULT_DOC_LAYOUT.marginLeft);
  const [marginRight, setMarginRight] = useState(DEFAULT_DOC_LAYOUT.marginRight);
  const [prevOrientation, setPrevOrientation] = useState(orientation);
  // Смена ориентации меняет ширину листа — зажимаем поля, чтобы колонка набора
  // не «схлопнулась» в узком портрете после широкого альбома.
  if (prevOrientation !== orientation) {
    setPrevOrientation(orientation);
    const cap = Math.round(
      (pageWidthForOrientation(orientation) - RULER_MIN_CONTENT) / 2,
    );
    const nextLeft = Math.max(RULER_MIN_MARGIN, Math.min(marginLeft, cap));
    const nextRight = Math.max(RULER_MIN_MARGIN, Math.min(marginRight, cap));
    if (nextLeft !== marginLeft) setMarginLeft(nextLeft);
    if (nextRight !== marginRight) setMarginRight(nextRight);
  }

  // Раскладка листа, которая уезжает в версию вместе с телом письма.
  const docLayout = useMemo<DocLayout>(
    () => ({ marginLeft, marginRight, orientation }),
    [marginLeft, marginRight, orientation],
  );
  const isRulerDefault = hasDefaultRulerMargins(docLayout);

  // Восстановление раскладки из открываемой версии. У версий, сохранённых до
  // появления маркера, раскладки нет — для них берём значения по умолчанию,
  // чтобы вид не «наследовался» от предыдущей открытой версии.
  const applyDocLayout = useCallback((layout: DocLayout | null) => {
    const next = layout || DEFAULT_DOC_LAYOUT;
    setOrientation(next.orientation);
    setMarginLeft(next.marginLeft);
    setMarginRight(next.marginRight);
  }, []);

  // Сброс линейки: возвращаем стандартные поля страницы одним действием, если
  // маркеры случайно утащили не туда. Ориентацию не трогаем — она задаётся
  // отдельной кнопкой и к линейке отношения не имеет.
  const resetRulerMargins = useCallback(() => {
    setMarginLeft(DEFAULT_DOC_LAYOUT.marginLeft);
    setMarginRight(DEFAULT_DOC_LAYOUT.marginRight);
    toast.success("Поля страницы сброшены к значениям по умолчанию");
  }, []);

  const isLandscape = orientation === "landscape";
  const PAGE_WIDTH = isLandscape ? 1122 : 794;
  const PAGE_HEIGHT = isLandscape ? 794 : 1122;
  const PAGE_PAD_V = 72;
  const CONTENT_HEIGHT = PAGE_HEIGHT - PAGE_PAD_V * 2;
  const PAGE_GAP = 32; // визуальный отступ между листами
  const PAGE_STRIDE = PAGE_HEIGHT + PAGE_GAP;

  return {
    orientation,
    setOrientation,
    rulerEnabled,
    toggleRuler,
    gridEnabled,
    toggleGrid,
    navPaneEnabled,
    toggleNavPane,
    marginLeft,
    setMarginLeft,
    marginRight,
    setMarginRight,
    docLayout,
    isRulerDefault,
    applyDocLayout,
    resetRulerMargins,
    PAGE_WIDTH,
    PAGE_HEIGHT,
    PAGE_PAD_V,
    CONTENT_HEIGHT,
    PAGE_GAP,
    PAGE_STRIDE,
  };
};

export type TPageLayout = ReturnType<typeof usePageLayout>;
