import { useMemo, useState } from "react";

import {
  paginateHtml,
  type StampInfo,
} from "../../../../InternalCorrespondenceIncomingView/lib";

import type { TComposeSource } from "./useComposeSource";

type TParams = Pick<TComposeSource, "panelMode" | "panelSource" | "panelSourceBody">;

/**
 * Режимы второй колонки у холста: просмотр входящего письма, сравнение версий
 * и рецензирование, плюс постраничная раскладка входящего письма.
 */
export const useSideModes = ({ panelMode, panelSource, panelSourceBody }: TParams) => {
  // Режим просмотра входящего письма включён по умолчанию, когда страница
  // открыта из «Ответить». При «Перенаправить» — выключен: там исходное письмо
  // по умолчанию лежит цитатой прямо в холсте (как в Outlook), а боковой показ
  // оригинала — альтернатива, которая эту цитату из холста убирает.
  const [showOriginalLetterSides, setShowOriginalLetterSides] = useState(
    !!(panelMode && panelSource) && panelMode !== "forward",
  );
  const [showVersionCompareSides, setShowVersionCompareSides] = useState(false);
  // Рецензирование — самостоятельный режим: своя колонка с подсветкой авторов
  // рядом с холстом. От истории версий и просмотра входящего письма не зависит,
  // включается в любой момент и по умолчанию включён.
  const [showAuthorship, setShowAuthorship] = useState(true);

  const toggleOriginalLetterSides = (checked: boolean) => {
    setShowOriginalLetterSides(checked);
    if (checked) {
      setShowVersionCompareSides(false);
    }
  };

  const [prevSource, setPrevSource] = useState({ panelMode, panelSource });
  if (
    prevSource.panelMode !== panelMode ||
    prevSource.panelSource !== panelSource
  ) {
    setPrevSource({ panelMode, panelSource });
    if (panelMode && panelSource && showOriginalLetterSides) {
      setShowVersionCompareSides(false);
    }
  }

  const [originalPage, setOriginalPage] = useState(0);
  const originalSheets = useMemo((): { pages: string[]; stamp: StampInfo } => {
    if (!panelMode || !panelSourceBody) return { pages: [], stamp: null };
    const res = paginateHtml(panelSourceBody, 14);
    const pages = [...res.pages];
    if (res.stamp) while (pages.length <= res.stamp.pageIndex) pages.push("");
    return { pages, stamp: res.stamp };
  }, [panelMode, panelSourceBody]);
  const originalTotal = Math.max(originalSheets.pages.length, 1);
  const originalCurrent = Math.min(originalPage, originalTotal - 1);

  return {
    showOriginalLetterSides,
    setShowOriginalLetterSides,
    showVersionCompareSides,
    setShowVersionCompareSides,
    showAuthorship,
    setShowAuthorship,
    toggleOriginalLetterSides,
    setOriginalPage,
    originalSheets,
    originalTotal,
    originalCurrent,
  };
};

export type TSideModes = ReturnType<typeof useSideModes>;
