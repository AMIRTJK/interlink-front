import {
  useOriginalCanvasScrollFollow,
  useSideCanvasScrollFollow,
} from "../useCanvasScrollFollow";
import {
  useNavPaneScrollFollow,
  usePanelsGroupScrollFollow,
} from "../usePaneScrollFollow";

import type { TComposeRefs } from "./useComposeRefs";
import type { TComposeSource } from "./useComposeSource";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSideModes } from "./useSideModes";
import type { TSidePanelsState } from "./useSidePanelsState";

type TParams = { id?: string | number } & Pick<
  TComposeRefs,
  | "originalCanvasWrapRef"
  | "rootScrollRef"
  | "pageCanvasRef"
  | "stickyHeaderRef"
  | "panelsGroupRef"
  | "navPaneWrapRef"
> &
  Pick<TComposeSource, "composeMode" | "sourceLetter"> &
  Pick<TSideModes, "showOriginalLetterSides"> &
  Pick<TEditorDocState, "pageCount"> &
  Pick<TPageLayout, "orientation" | "navPaneEnabled"> &
  Pick<TSidePanelsState, "panelsInToolbar">;

export const useEditorScrollFollow = ({
  id,
  originalCanvasWrapRef,
  rootScrollRef,
  pageCanvasRef,
  stickyHeaderRef,
  panelsGroupRef,
  navPaneWrapRef,
  composeMode,
  sourceLetter,
  showOriginalLetterSides,
  pageCount,
  orientation,
  navPaneEnabled,
  panelsInToolbar,
}: TParams) => {
  // Реквизиты и исходное письмо открываются модалками — форма над редактором
  // больше не сворачивается, раскладка под ней постоянна.
  const formExpanded = false;

  // Все «пришвартованные» блоки (боковые холсты, группа панелей, область
  // навигации) держатся в поле зрения одинаково: CSS position:sticky здесь
  // перехватывает серая область с overflow, поэтому смещаем их вручную по
  // scroll/resize через transform. Подробности — в самих хуках.
  useSideCanvasScrollFollow({
    showOriginalLetterSides,
    originalCanvasWrapRef,
    rootScrollRef,
    pageCanvasRef,
    stickyHeaderRef,
    composeMode,
    sourceLetter,
  });

  useOriginalCanvasScrollFollow({
    showOriginalLetterSides,
    originalCanvasWrapRef,
    rootScrollRef,
    pageCanvasRef,
    stickyHeaderRef,
    composeMode,
    sourceLetter,
    pageCount,
    orientation,
    formExpanded,
    panelsInToolbar,
  });

  usePanelsGroupScrollFollow({
    id,
    panelsGroupRef,
    rootScrollRef,
    pageCanvasRef,
    stickyHeaderRef,
    pageCount,
    orientation,
    formExpanded,
    panelsInToolbar,
  });

  useNavPaneScrollFollow({
    navPaneEnabled,
    navPaneWrapRef,
    rootScrollRef,
    pageCanvasRef,
    stickyHeaderRef,
    pageCount,
    orientation,
    formExpanded,
    panelsInToolbar,
  });
};
