import { useEffect, useRef } from "react";

import { sanitizeHtml } from "@shared/lib";

import { cleanEditorArtifacts } from "../editorCaret";

import type { TActiveVersion } from "./useActiveVersion";
import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeRefs } from "./useComposeRefs";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorCore } from "./useEditorCore";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSideModes } from "./useSideModes";

type TParams = Pick<TDocumentData, "allVersions" | "signedVersionObj"> &
  Pick<TActiveVersion, "activeVersionId" | "setActiveVersionId" | "latestVersionId"> &
  Pick<TPageLayout, "applyDocLayout"> &
  Pick<
    TComposeRefs,
    "editorRef" | "paginateEditorRef" | "hasPickedCompareVersionRef"
  > &
  Pick<TEditorDocState, "setEditorContent" | "setPageCount"> &
  Pick<TAuthorshipView, "setHasLocalEdits"> &
  Pick<TEditorCore, "resetHistory"> &
  Pick<TSideModes, "showVersionCompareSides" | "setShowVersionCompareSides">;

/**
 * Загрузка актуальной (или подписанной) версии в холст при появлении новой
 * версии и выбор версии по умолчанию для режима сравнения.
 */
export const useVersionAutoload = ({
  allVersions,
  signedVersionObj,
  activeVersionId,
  setActiveVersionId,
  latestVersionId,
  applyDocLayout,
  editorRef,
  paginateEditorRef,
  hasPickedCompareVersionRef,
  setEditorContent,
  setPageCount,
  setHasLocalEdits,
  resetHistory,
  showVersionCompareSides,
  setShowVersionCompareSides,
}: TParams) => {
  // id последней версии, которую мы автоматически подгрузили в редактор.
  // Позволяет переключаться на новую версию после сохранения/подписания,
  // но не сбрасывать выбранную вручную старую версию при обычном рефетче.
  const autoLoadedLatestRef = useRef<string | number | null>(null);

  useEffect(() => {
    if (allVersions.length === 0) return;
    const targetVersion =
      signedVersionObj || allVersions[allVersions.length - 1];

    const isNewVersionId = autoLoadedLatestRef.current !== targetVersion.id;
    if (isNewVersionId) {
      autoLoadedLatestRef.current = targetVersion.id;
      setActiveVersionId(targetVersion.id);
      applyDocLayout(targetVersion.layout);
    }

    if (editorRef.current && targetVersion.content) {
      const currentCleanHtml = cleanEditorArtifacts(
        editorRef.current.innerHTML,
      );
      const incomingCleanHtml = cleanEditorArtifacts(targetVersion.content);

      if (isNewVersionId && currentCleanHtml !== incomingCleanHtml) {
        const safeContent = sanitizeHtml(targetVersion.content);
        editorRef.current.innerHTML = safeContent;
        setEditorContent(safeContent);
        setHasLocalEdits(false);
        // Пагинируем синхронно, не дожидаясь rAF-цепочки от setEditorContent:
        // она может не сработать (React пропускает рендер при равном значении
        // стейта), а в свежезагруженном теле нет распорок — без немедленной
        // пагинации текст первого рендера ложится в зазор между листами.
        if (paginateEditorRef.current) {
          setPageCount(paginateEditorRef.current());
        }
        // Загружено другое содержимое — прежняя история изменений неприменима.
        resetHistory();
      }
    }
  }, [
    allVersions,
    signedVersionObj,
    applyDocLayout,
    editorRef,
    paginateEditorRef,
    resetHistory,
    setActiveVersionId,
    setEditorContent,
    setHasLocalEdits,
    setPageCount,
  ]);

  useEffect(() => {
    if (showVersionCompareSides && allVersions.length < 2) {
      setShowVersionCompareSides(false);
    }
  }, [showVersionCompareSides, allVersions.length, setShowVersionCompareSides]);

  // Слева режим сравнения всегда держит актуальную версию, поэтому справа по
  // умолчанию ставим предыдущую — иначе обе колонки показывали бы один и тот
  // же текст и сравнивать было бы нечего.
  //
  // Эффект объявлен ПОСЛЕ того, что подтягивает последнюю версию: тот на каждом
  // обновлении списка версий возвращает activeVersionId к актуальной, и без
  // поправки после каждого сохранения справа снова оказывался бы тот же текст.
  useEffect(() => {
    if (!showVersionCompareSides || allVersions.length < 2) return;
    if (hasPickedCompareVersionRef.current) return;
    if (
      activeVersionId !== null &&
      String(activeVersionId) !== String(latestVersionId)
    ) {
      return;
    }
    setActiveVersionId(allVersions[allVersions.length - 2].id);
  }, [
    showVersionCompareSides,
    allVersions,
    latestVersionId,
    activeVersionId,
    hasPickedCompareVersionRef,
    setActiveVersionId,
  ]);
};
