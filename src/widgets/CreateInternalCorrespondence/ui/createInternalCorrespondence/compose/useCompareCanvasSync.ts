import { useEffect, useRef } from "react";

import { sanitizeHtml } from "@shared/lib";

import type { TActiveVersion } from "./useActiveVersion";
import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeRefs } from "./useComposeRefs";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSideModes } from "./useSideModes";

type TParams = Pick<TSideModes, "showVersionCompareSides"> &
  Pick<TActiveVersion, "latestVersion" | "latestVersionId" | "activeVersion"> &
  Pick<TPageLayout, "applyDocLayout"> &
  Pick<TComposeRefs, "editorRef" | "paginateEditorRef"> &
  Pick<TEditorDocState, "setEditorContent" | "setPageCount"> &
  Pick<TAuthorshipView, "setHasLocalEdits">;

export const useCompareCanvasSync = ({
  showVersionCompareSides,
  latestVersion,
  latestVersionId,
  activeVersion,
  applyDocLayout,
  editorRef,
  paginateEditorRef,
  setEditorContent,
  setPageCount,
  setHasLocalEdits,
}: TParams) => {
  // Правый холст в режиме сравнения синхронизируем с последней версией только
  // при ВХОДЕ в режим и при появлении новой последней версии (новый id). При
  // переключении сравниваемой (левой) версии activeVersion меняется, но правый
  // холст трогать нельзя — иначе затрутся несохранённые правки пользователя.
  const lastCompareSyncRef = useRef<string | number | null>(null);
  useEffect(() => {
    if (showVersionCompareSides && latestVersion && latestVersion.content) {
      if (lastCompareSyncRef.current === latestVersionId) return;
      lastCompareSyncRef.current = latestVersionId;
      if (editorRef.current) {
        const safeContent = sanitizeHtml(latestVersion.content);
        if (editorRef.current.innerHTML !== safeContent) {
          // Раскладку применяем вместе с телом: колонка набора должна совпасть с
          // той, в которой версия сохранялась.
          applyDocLayout(latestVersion.layout);
          editorRef.current.innerHTML = safeContent;
          setEditorContent(safeContent);
          setHasLocalEdits(false);
          if (paginateEditorRef.current) {
            const nextPageCount = paginateEditorRef.current();
            setPageCount(nextPageCount);
          }
        }
      }
    } else if (!showVersionCompareSides) {
      // Вышли из режима сравнения — сбрасываем метку, чтобы повторный вход снова
      // подтянул актуальную версию в правый холст.
      lastCompareSyncRef.current = null;
      if (activeVersion && activeVersion.content && editorRef.current) {
        const safeContent = sanitizeHtml(activeVersion.content);
        if (editorRef.current.innerHTML !== safeContent) {
          applyDocLayout(activeVersion.layout);
          editorRef.current.innerHTML = safeContent;
          setEditorContent(safeContent);
          setHasLocalEdits(false);
          if (paginateEditorRef.current) {
            const nextPageCount = paginateEditorRef.current();
            setPageCount(nextPageCount);
          }
        }
      }
    }
  }, [
    showVersionCompareSides,
    latestVersion,
    latestVersionId,
    activeVersion,
    applyDocLayout,
    editorRef,
    paginateEditorRef,
    setEditorContent,
    setHasLocalEdits,
    setPageCount,
  ]);
};
