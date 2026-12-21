import { ToolbarFormatGroup } from "../toolbar/ToolbarFormatGroup";
import { ToolbarPageGroup } from "../toolbar/ToolbarPageGroup";
import { ToolbarParagraphGroup } from "../toolbar/ToolbarParagraphGroup";
import { ToolbarViewToggles } from "../toolbar/ToolbarViewToggles";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "id"
  | "isReadOnly"
  | "canUndo"
  | "canRedo"
  | "undoEdit"
  | "redoEdit"
  | "activeFmt"
  | "execCmd"
  | "fontSize"
  | "showFontSizeDropdown"
  | "setShowFontSizeDropdown"
  | "handleFontSize"
  | "openParagraphDialog"
  | "insertPageBreak"
  | "orientation"
  | "setOrientation"
  | "importingWord"
  | "wordInputRef"
  | "handleImportWord"
  | "rulerEnabled"
  | "toggleRuler"
  | "isRulerDefault"
  | "resetRulerMargins"
  | "gridEnabled"
  | "toggleGrid"
  | "navPaneEnabled"
  | "toggleNavPane"
  | "panelsInToolbar"
  | "setPanelsInToolbar"
  | "panelMode"
  | "panelSource"
  | "showOriginalLetterSides"
  | "toggleOriginalLetterSides"
  | "allVersions"
  | "showVersionCompareSides"
  | "toggleVersionCompareSides"
  | "showAuthorship"
  | "setShowAuthorship"
>;

/** Строка тулбара редактора: формат, абзац, лист и переключатели «Вида». */
export const EditorToolbarRow = ({
  id,
  isReadOnly,
  canUndo,
  canRedo,
  undoEdit,
  redoEdit,
  activeFmt,
  execCmd,
  fontSize,
  showFontSizeDropdown,
  setShowFontSizeDropdown,
  handleFontSize,
  openParagraphDialog,
  insertPageBreak,
  orientation,
  setOrientation,
  importingWord,
  wordInputRef,
  handleImportWord,
  rulerEnabled,
  toggleRuler,
  isRulerDefault,
  resetRulerMargins,
  gridEnabled,
  toggleGrid,
  navPaneEnabled,
  toggleNavPane,
  panelsInToolbar,
  setPanelsInToolbar,
  panelMode,
  panelSource,
  showOriginalLetterSides,
  toggleOriginalLetterSides,
  allVersions,
  showVersionCompareSides,
  toggleVersionCompareSides,
  showAuthorship,
  setShowAuthorship,
}: TProps) => (
  <div className="px-3 py-2 rounded-t-2xl border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center gap-0.5 dark:border-th-high dark:bg-th-base/60">
    <ToolbarFormatGroup
      isReadOnly={isReadOnly}
      canUndo={canUndo}
      canRedo={canRedo}
      undoEdit={undoEdit}
      redoEdit={redoEdit}
      activeFmt={activeFmt}
      execCmd={execCmd}
      fontSize={fontSize}
      showFontSizeDropdown={showFontSizeDropdown}
      setShowFontSizeDropdown={setShowFontSizeDropdown}
      handleFontSize={handleFontSize}
    />
    <ToolbarParagraphGroup
      isReadOnly={isReadOnly}
      activeFmt={activeFmt}
      execCmd={execCmd}
      openParagraphDialog={openParagraphDialog}
    />
    <ToolbarPageGroup
      isReadOnly={isReadOnly}
      insertPageBreak={insertPageBreak}
      orientation={orientation}
      setOrientation={setOrientation}
      importingWord={importingWord}
      wordInputRef={wordInputRef}
      handleImportWord={handleImportWord}
    />
    <ToolbarViewToggles
      rulerEnabled={rulerEnabled}
      toggleRuler={toggleRuler}
      isRulerDefault={isRulerDefault}
      resetRulerMargins={resetRulerMargins}
      gridEnabled={gridEnabled}
      toggleGrid={toggleGrid}
      navPaneEnabled={navPaneEnabled}
      toggleNavPane={toggleNavPane}
      hasSectionsToggle={!!id}
      panelsInToolbar={panelsInToolbar}
      setPanelsInToolbar={setPanelsInToolbar}
      hasIncomingSource={!!(panelMode && panelSource)}
      showOriginalLetterSides={showOriginalLetterSides}
      toggleOriginalLetterSides={toggleOriginalLetterSides}
      hasVersions={allVersions.length > 0}
      showVersionCompareSides={showVersionCompareSides}
      toggleVersionCompareSides={toggleVersionCompareSides}
      showAuthorship={showAuthorship}
      toggleAuthorship={setShowAuthorship}
    />
  </div>
);
