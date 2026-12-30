import { sanitizeHtml, toast } from "@shared/lib";

import type { TActiveVersion } from "./useActiveVersion";
import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeRefs } from "./useComposeRefs";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorCore } from "@entities/correspondence";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSideModes } from "./useSideModes";
import type { TSigningState } from "./useSigningState";

type TParams = Pick<TDocumentData, "allVersions"> &
  Pick<
    TSideModes,
    | "showVersionCompareSides"
    | "setShowVersionCompareSides"
    | "setShowOriginalLetterSides"
  > &
  Pick<TActiveVersion, "setActiveVersionId" | "latestVersionId"> &
  Pick<
    TComposeRefs,
    "hasPickedCompareVersionRef" | "editorRef" | "paginateEditorRef"
  > &
  Pick<TPageLayout, "applyDocLayout"> &
  Pick<TEditorDocState, "setEditorContent" | "setPageCount"> &
  Pick<TAuthorshipView, "setHasLocalEdits"> &
  Pick<TSigningState, "finalSigner" | "setStampVisible"> &
  Pick<TEditorCore, "resetHistory">;

/** Переключение режима сравнения и выбор версии в истории версий. */
export const useVersionSwitching = ({
  allVersions,
  showVersionCompareSides,
  setShowVersionCompareSides,
  setShowOriginalLetterSides,
  setActiveVersionId,
  latestVersionId,
  hasPickedCompareVersionRef,
  editorRef,
  paginateEditorRef,
  applyDocLayout,
  setEditorContent,
  setPageCount,
  setHasLocalEdits,
  finalSigner,
  setStampVisible,
  resetHistory,
}: TParams) => {
  const toggleVersionCompareSides = (checked: boolean) => {
    if (checked && allVersions.length < 2) {
      toast.info(
        "В документе пока только 1 версия. Режим сравнения станет доступен после появления 2-й версии.",
      );
      setShowVersionCompareSides(false);
      return;
    }
    setShowVersionCompareSides(checked);
    if (checked) {
      setShowOriginalLetterSides(false);
      // Каждый вход в режим начинается с версии по умолчанию (предыдущей),
      // прошлый выбор пользователя не тянем.
      hasPickedCompareVersionRef.current = false;
    } else {
      hasPickedCompareVersionRef.current = false;
      // Выходя из режима, возвращаемся на актуальную версию: иначе подставленная
      // справа предыдущая осталась бы выбранной и заблокировала редактор
      // (isOldVersionSelected).
      setActiveVersionId(latestVersionId);
    }
  };

  const handleSelectVersion = (content: string, versionId: string | number) => {
    setActiveVersionId(versionId);
    // Дальше версию справа выбирает пользователь — подстановка предыдущей по
    // умолчанию больше не вмешивается.
    hasPickedCompareVersionRef.current = true;
    if (!showVersionCompareSides) {
      if (editorRef.current) {
        const target = allVersions.find((v) => v.id === versionId);
        // Переключение версии восстанавливает и её раскладку — иначе поля
        // остались бы от предыдущей открытой версии.
        applyDocLayout(target?.layout ?? null);
        const safeContent = sanitizeHtml(content);
        editorRef.current.innerHTML = safeContent;
        setEditorContent(safeContent);
        setHasLocalEdits(false);
        if (!target?.is_selected && !finalSigner?.dsApplied) {
          setStampVisible(false);
        }
        if (paginateEditorRef.current) {
          const nextPageCount = paginateEditorRef.current();
          setPageCount(nextPageCount);
        }
        resetHistory();
      }
    }
  };

  return { toggleVersionCompareSides, handleSelectVersion };
};
