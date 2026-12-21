import { useState } from "react";

/** Боковые панели документа: одновременно раскрыта только одна. */
export const useSidePanelsState = () => {
  const [approversOpen, setApproversOpen] = useState(false);
  const [signerOpen, setSignerOpen] = useState(false);
  const [incomingOpen, setIncomingOpen] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  // Демо-режим (для показа руководству): «цилиндры» разделов выносятся в
  // горизонтальную панель под тулбаром, а боковые вкладки у холста скрываются.
  // Сами панели по-прежнему открываются у холста. По умолчанию выключен —
  // текущий функционал не меняется.
  const [panelsInToolbar, setPanelsInToolbar] = useState(false);

  const handleOpenApprovers = () => {
    setApproversOpen(true);
    setSignerOpen(false);
    setIncomingOpen(false);
    setVersionsOpen(false);
    setAttachmentsOpen(false);
    setCommentsOpen(false);
  };

  const handleOpenSigner = () => {
    setSignerOpen(true);
    setApproversOpen(false);
    setIncomingOpen(false);
    setVersionsOpen(false);
    setAttachmentsOpen(false);
    setCommentsOpen(false);
  };

  const handleOpenIncoming = () => {
    setIncomingOpen(true);
    setApproversOpen(false);
    setSignerOpen(false);
    setVersionsOpen(false);
    setAttachmentsOpen(false);
    setCommentsOpen(false);
  };

  const handleOpenVersions = () => {
    setVersionsOpen(true);
    setApproversOpen(false);
    setSignerOpen(false);
    setIncomingOpen(false);
    setAttachmentsOpen(false);
    setCommentsOpen(false);
  };

  const handleOpenAttachments = () => {
    setAttachmentsOpen(true);
    setApproversOpen(false);
    setSignerOpen(false);
    setIncomingOpen(false);
    setVersionsOpen(false);
    setCommentsOpen(false);
  };

  const handleOpenComments = () => {
    setCommentsOpen(true);
    setApproversOpen(false);
    setSignerOpen(false);
    setIncomingOpen(false);
    setVersionsOpen(false);
    setAttachmentsOpen(false);
  };
  return {
    approversOpen,
    setApproversOpen,
    signerOpen,
    setSignerOpen,
    incomingOpen,
    setIncomingOpen,
    versionsOpen,
    setVersionsOpen,
    attachmentsOpen,
    setAttachmentsOpen,
    commentsOpen,
    setCommentsOpen,
    panelsInToolbar,
    setPanelsInToolbar,
    handleOpenApprovers,
    handleOpenSigner,
    handleOpenIncoming,
    handleOpenVersions,
    handleOpenAttachments,
    handleOpenComments,
  };
};

export type TSidePanelsState = ReturnType<typeof useSidePanelsState>;
