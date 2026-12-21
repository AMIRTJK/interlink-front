import { useState } from "react";
import { type AttachedFile } from "@widgets/CreateInternalCorrespondence";
import { ToolbarSection } from "./incomingPreviewModalModel";

export function usePreviewPanelToggles(mappedAttachments: AttachedFile[]) {
  const [showTaskPanel, setShowTaskPanel] = useState(false);
  const [signersOpen, setSignersOpen] = useState(false);
  const [approversOpen, setApproversOpen] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);

  const openSigners = () => {
    setSignersOpen(true);
    setApproversOpen(false);
    setVersionsOpen(false);
    setShowTaskPanel(false);
    setAttachmentsOpen(false);
  };
  const openApprovers = () => {
    setApproversOpen(true);
    setSignersOpen(false);
    setVersionsOpen(false);
    setShowTaskPanel(false);
    setAttachmentsOpen(false);
  };
  const openVersions = () => {
    setVersionsOpen(true);
    setSignersOpen(false);
    setApproversOpen(false);
    setShowTaskPanel(false);
    setAttachmentsOpen(false);
  };
  const openTask = () => {
    setShowTaskPanel(true);
    setSignersOpen(false);
    setApproversOpen(false);
    setVersionsOpen(false);
    setAttachmentsOpen(false);
  };
  const openAttachments = () => {
    setAttachmentsOpen(true);
    setShowTaskPanel(false);
    setSignersOpen(false);
    setApproversOpen(false);
    setVersionsOpen(false);
  };

  const sections: ToolbarSection[] = [
    {
      key: "task",
      label: "Поручение",
      dotClass: "bg-indigo-500",
      isOpen: showTaskPanel,
      onToggle: () => (showTaskPanel ? setShowTaskPanel(false) : openTask()),
    },
    {
      key: "versions",
      label: "История версий",
      dotClass: "bg-amber-500",
      isOpen: versionsOpen,
      onToggle: () => (versionsOpen ? setVersionsOpen(false) : openVersions()),
    },
    {
      key: "signers",
      label: "Подписывающий",
      dotStyle: { backgroundColor: "oklch(0.6 0.25 250)" },
      isOpen: signersOpen,
      onToggle: () => (signersOpen ? setSignersOpen(false) : openSigners()),
    },
    {
      key: "approvers",
      label: "Согласующие",
      dotStyle: { backgroundColor: "oklch(0.828 0.189 84.429)" },
      isOpen: approversOpen,
      onToggle: () => (approversOpen ? setApproversOpen(false) : openApprovers()),
    },
    {
      key: "attachments",
      label: "Вложения",
      dotClass: "bg-teal-500",
      badge: mappedAttachments.length > 0 ? mappedAttachments.length : undefined,
      isOpen: attachmentsOpen,
      onToggle: () => (attachmentsOpen ? setAttachmentsOpen(false) : openAttachments()),
    },
  ];

  return {
    showTaskPanel,
    setShowTaskPanel,
    signersOpen,
    setSignersOpen,
    approversOpen,
    setApproversOpen,
    versionsOpen,
    setVersionsOpen,
    attachmentsOpen,
    setAttachmentsOpen,
    openSigners,
    openApprovers,
    openVersions,
    openTask,
    openAttachments,
    sections,
  };
}
