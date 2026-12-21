import { useMemo, useState } from "react";

import {
  paginateHtml,
  type StampInfo,
} from "../../../../InternalCorrespondenceIncomingView/lib";
import { EDITOR_BASE_FONT_SIZE } from "../../../lib/constants";
import { useAuthorship } from "../authorship";

import type { TActiveVersion } from "./useActiveVersion";
import type { TDocumentData } from "./useDocumentData";
import type { TSideModes } from "./useSideModes";

type TParams = Pick<TSideModes, "showAuthorship" | "showVersionCompareSides"> &
  Pick<TDocumentData, "allVersions"> &
  Pick<TActiveVersion, "activeVersion">;

/**
 * Рецензирование и колонка сравнения версий: подсветка авторов, флаг
 * несохранённых правок и постраничная раскладка сравниваемой версии.
 */
export const useAuthorshipView = ({
  showAuthorship,
  showVersionCompareSides,
  allVersions,
  activeVersion,
}: TParams) => {
  // Рецензирование подсвечивает выбранную версию — тот холст, в котором она
  // показана: в режиме истории версий это правая колонка, вне его — основной
  // холст. От самого режима истории включение режима не зависит, нужны только
  // версии.
  const isAuthorshipActive = showAuthorship && allVersions.length > 0;
  const authorshipVersion = activeVersion;

  // Правки в холсте, которых ещё нет ни в одной версии. Взводится на вводе,
  // сбрасывается, когда в холст кладут тело версии, и здесь — когда с бэкенда
  // приходит обновлённый список версий, то есть после сохранения.
  const [hasLocalEdits, setHasLocalEdits] = useState(false);
  const [prevVersions, setPrevVersions] = useState(allVersions);
  if (prevVersions !== allVersions) {
    setPrevVersions(allVersions);
    if (hasLocalEdits) setHasLocalEdits(false);
  }

  const authorship = useAuthorship(
    allVersions,
    isAuthorshipActive,
    authorshipVersion?.id ?? null,
  );

  // В режиме истории версий подсветка уезжает в правую колонку — она рисует
  // сохранённую версию и правкам в основном холсте не подвержена. Вне режима
  // подсветка ложится слоем на основной холст, и там она описывает последнее
  // сохранённое состояние: как только в холсте появляются свои правки, текст и
  // подложки разъезжаются, поэтому слой убираем до сохранения.
  const showAuthorshipInCompare = isAuthorshipActive && showVersionCompareSides;
  const showAuthorshipMarks =
    isAuthorshipActive && !showVersionCompareSides && !hasLocalEdits;

  const versionCompareSheets = useMemo((): { pages: string[]; stamp: StampInfo } => {
    if (!showVersionCompareSides) return { pages: [], stamp: null };

    const source = showAuthorshipInCompare
      ? authorship.markedHtml
      : activeVersion?.content;
    if (!source) return { pages: [], stamp: null };

    const res = paginateHtml(source, EDITOR_BASE_FONT_SIZE);
    const pages = [...res.pages];
    if (res.stamp) while (pages.length <= res.stamp.pageIndex) pages.push("");
    return { pages, stamp: res.stamp };
  }, [
    showVersionCompareSides,
    showAuthorshipInCompare,
    authorship.markedHtml,
    activeVersion,
  ]);

  const versionCompareTotal = Math.max(versionCompareSheets.pages.length, 1);

  const isActiveVersionForSign = activeVersion ? !!activeVersion.is_selected : false;

  return {
    isAuthorshipActive,
    authorshipVersion,
    hasLocalEdits,
    setHasLocalEdits,
    authorship,
    showAuthorshipInCompare,
    showAuthorshipMarks,
    versionCompareSheets,
    versionCompareTotal,
    isActiveVersionForSign,
  };
};

export type TAuthorshipView = ReturnType<typeof useAuthorshipView>;
