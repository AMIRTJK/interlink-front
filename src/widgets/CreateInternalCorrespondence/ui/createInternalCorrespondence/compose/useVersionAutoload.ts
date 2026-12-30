import { useEffect, useRef } from "react";

import { sanitizeHtml } from "@shared/lib";

import { cleanEditorArtifacts } from "@entities/correspondence";

import type { TActiveVersion } from "./useActiveVersion";
import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeRefs } from "./useComposeRefs";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorCore } from "@entities/correspondence";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSideModes } from "./useSideModes";

type TParams = { locationState: unknown } & Pick<
  TDocumentData,
  "allVersions" | "signedVersionObj" | "rawWorkflowData"
> &
  Pick<
    TActiveVersion,
    | "navTargetVersionId"
    | "activeVersionId"
    | "setActiveVersionId"
    | "latestVersionId"
  > &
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
 * Загрузка в холст версии из перехода (navigate state) либо актуальной или
 * подписанной при появлении новой, и выбор версии по умолчанию для режима сравнения.
 */
export const useVersionAutoload = ({
  locationState,
  allVersions,
  signedVersionObj,
  rawWorkflowData,
  navTargetVersionId,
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
  // Переход, версия которого уже открыта: каждый срабатывает один раз, иначе
  // рефетч версий возвращал бы пользователя к ней после ручного выбора.
  const appliedNavStateRef = useRef<unknown>(null);
  // Подписанная версия определяется только по маршруту согласования. Если он
  // пришёл позже перехода, она не должна сменить открытую по ссылке версию.
  const isNavAwaitingWorkflowRef = useRef(false);
  const isWorkflowLoaded = Boolean(rawWorkflowData);

  useEffect(() => {
    if (allVersions.length === 0) return;
    const defaultVersion =
      signedVersionObj || allVersions[allVersions.length - 1];
    if (!defaultVersion) return;
    const navVersion =
      appliedNavStateRef.current !== locationState
        ? allVersions.find((v) => v.id === navTargetVersionId)
        : undefined;
    const targetVersion = navVersion ?? defaultVersion;

    if (navVersion) {
      appliedNavStateRef.current = locationState;
      isNavAwaitingWorkflowRef.current = !isWorkflowLoaded;
    } else if (isNavAwaitingWorkflowRef.current && isWorkflowLoaded) {
      isNavAwaitingWorkflowRef.current = false;
      autoLoadedLatestRef.current = defaultVersion.id;
    }

    const shouldLoadVersion =
      Boolean(navVersion) || autoLoadedLatestRef.current !== defaultVersion.id;
    if (shouldLoadVersion) {
      autoLoadedLatestRef.current = defaultVersion.id;
      setActiveVersionId(targetVersion.id);
      applyDocLayout(targetVersion.layout);
    }

    if (editorRef.current && targetVersion.content) {
      const currentCleanHtml = cleanEditorArtifacts(
        editorRef.current.innerHTML,
      );
      const incomingCleanHtml = cleanEditorArtifacts(targetVersion.content);

      if (shouldLoadVersion && currentCleanHtml !== incomingCleanHtml) {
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
    locationState,
    navTargetVersionId,
    isWorkflowLoaded,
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
    const previousVersion = allVersions[allVersions.length - 2];
    if (previousVersion) setActiveVersionId(previousVersion.id);
  }, [
    showVersionCompareSides,
    allVersions,
    latestVersionId,
    activeVersionId,
    hasPickedCompareVersionRef,
    setActiveVersionId,
  ]);
};
