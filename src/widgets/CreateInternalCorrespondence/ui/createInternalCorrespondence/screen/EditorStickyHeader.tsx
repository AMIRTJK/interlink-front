import type { ComponentProps } from "react";

import { If } from "@shared/ui";

import { IncomingPagerBar } from "../toolbar/IncomingPagerBar";
import { ReviewBar } from "../toolbar/ReviewBar";
import { SectionCylindersBar } from "../toolbar/SectionCylindersBar";
import { VersionComparePagerBar } from "../toolbar/VersionComparePagerBar";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

import { EditorToolbarRow } from "./EditorToolbarRow";

type TProps = ComponentProps<typeof EditorToolbarRow> &
  Pick<
    TComposeVm,
    | "stickyHeaderRef"
    | "incomingOpen"
    | "setIncomingOpen"
    | "handleOpenIncoming"
    | "versionsOpen"
    | "setVersionsOpen"
    | "handleOpenVersions"
    | "attachments"
    | "attachmentsOpen"
    | "setAttachmentsOpen"
    | "handleOpenAttachments"
    | "signerOpen"
    | "setSignerOpen"
    | "handleOpenSigner"
    | "approversOpen"
    | "setApproversOpen"
    | "handleOpenApprovers"
    | "commentsOpen"
    | "setCommentsOpen"
    | "handleOpenComments"
    | "originalCurrent"
    | "originalTotal"
    | "setOriginalPage"
    | "latestVersion"
    | "latestVersionId"
    | "activeVersion"
    | "versionCompareTotal"
    | "isAuthorshipActive"
    | "authorshipVersion"
    | "hasLocalEdits"
    | "authorship"
  >;

/** Липкая шапка редактора: тулбар, панель разделов и полосы режимов колонки. */
export const EditorStickyHeader = (props: TProps) => {
  const {
    id,
    stickyHeaderRef,
    panelsInToolbar,
    panelMode,
    panelSource,
    showOriginalLetterSides,
    showVersionCompareSides,
    incomingOpen,
    setIncomingOpen,
    handleOpenIncoming,
    versionsOpen,
    setVersionsOpen,
    handleOpenVersions,
    attachments,
    attachmentsOpen,
    setAttachmentsOpen,
    handleOpenAttachments,
    signerOpen,
    setSignerOpen,
    handleOpenSigner,
    approversOpen,
    setApproversOpen,
    handleOpenApprovers,
    commentsOpen,
    setCommentsOpen,
    handleOpenComments,
    originalCurrent,
    originalTotal,
    setOriginalPage,
    latestVersion,
    latestVersionId,
    activeVersion,
    versionCompareTotal,
    isAuthorshipActive,
    authorshipVersion,
    hasLocalEdits,
    authorship,
  } = props;

  return (
    <div ref={stickyHeaderRef} data-sticky-editor-header className="ui-glass-overlay sticky top-0 z-[70] rounded-t-2xl bg-white dark:bg-th-raised">
    <EditorToolbarRow {...props} />

    {/* Демо-режим: горизонтальная панель разделов под тулбаром.
        «Цилиндры» открывают те же панели у холста, что и боковые
        вкладки (боковые вкладки при этом скрыты). */}
    {panelsInToolbar && !!id && (
      <SectionCylindersBar
        incomingOpen={incomingOpen}
        setIncomingOpen={setIncomingOpen}
        handleOpenIncoming={handleOpenIncoming}
        versionsOpen={versionsOpen}
        setVersionsOpen={setVersionsOpen}
        handleOpenVersions={handleOpenVersions}
        attachmentsCount={attachments.length}
        attachmentsOpen={attachmentsOpen}
        setAttachmentsOpen={setAttachmentsOpen}
        handleOpenAttachments={handleOpenAttachments}
        signerOpen={signerOpen}
        setSignerOpen={setSignerOpen}
        handleOpenSigner={handleOpenSigner}
        approversOpen={approversOpen}
        setApproversOpen={setApproversOpen}
        handleOpenApprovers={handleOpenApprovers}
        commentsOpen={commentsOpen}
        setCommentsOpen={setCommentsOpen}
        handleOpenComments={handleOpenComments}
      />
    )}

    {/* Закреплённая панель пагинации входящего письма — на всю ширину
        блока, под разделом с кнопками импорта. При прокрутке страницы
        прилипает к верхнему краю окна и всегда остаётся доступной. */}
    {showOriginalLetterSides && panelMode && panelSource && (
      <IncomingPagerBar
        sourceId={panelSource.id}
        originalCurrent={originalCurrent}
        originalTotal={originalTotal}
        setOriginalPage={setOriginalPage}
      />
    )}

    <If is={Boolean(showVersionCompareSides && activeVersion)}>
      <VersionComparePagerBar
        latestVersionNumber={latestVersion?.versionNumber}
        activeVersionNumber={activeVersion?.versionNumber}
        activeVersionDate={activeVersion?.date}
        versionCompareTotal={versionCompareTotal}
      />
    </If>

    <If is={isAuthorshipActive}>
      <ReviewBar
        versionNumber={authorshipVersion?.versionNumber}
        isLatestVersion={authorshipVersion?.id === latestVersionId}
        isStale={hasLocalEdits && !showVersionCompareSides}
        authorshipLegend={authorship.legend}
      />
    </If>
    </div>
  );
};
