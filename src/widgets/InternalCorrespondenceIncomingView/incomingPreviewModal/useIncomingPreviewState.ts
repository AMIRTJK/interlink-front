import { useState, useEffect, useMemo, type RefObject } from "react";
import {
  mapServerAttachment,
  type AttachedFile,
} from "@widgets/CreateInternalCorrespondence";
import { paginateHtml } from "../lib";
import {
  PreviewApprover,
  IncomingPreviewModalProps,
} from "./incomingPreviewModalModel";
import { usePreviewPanelToggles } from "./usePreviewPanelToggles";
import { usePreviewPanelsFollow } from "./usePreviewPanelsFollow";
import { usePreviewScaleInput } from "./usePreviewScaleInput";
import { usePreviewApproversLists } from "./usePreviewApproversLists";

interface IPreviewRefs {
  scrollRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  panelsGroupRef: RefObject<HTMLDivElement | null>;
  pageRefs: RefObject<(HTMLDivElement | null)[]>;
}

export function useIncomingPreviewState(
  props: IncomingPreviewModalProps,
  refs: IPreviewRefs
) {
  const {
    html,
    fontSize = 14,
    signatures = [],
    approvals = [],
    attachments = [],
    correspondenceId,
    activeVersionId,
    onClose,
  } = props;

  const [zoom, setZoom] = useState(1);

  const [previewAttachment, setPreviewAttachment] = useState<AttachedFile | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [activeApprover, setActiveApprover] = useState<PreviewApprover | null>(null);
  const [approversPanelOpen, setApproversPanelOpen] = useState(false);

  const [panelSearch, setPanelSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "signer" | "approver">("all");
  const [zoomedStampSrc, setZoomedStampSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!zoomedStampSrc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedStampSrc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedStampSrc]);

  const mappedAttachments: AttachedFile[] = useMemo(
    () => (attachments || []).map((att: any) => mapServerAttachment(att, correspondenceId)),
    [attachments, correspondenceId]
  );

  const panels = usePreviewPanelToggles(mappedAttachments);

  usePreviewPanelsFollow(html, zoom, refs);

  const scale = usePreviewScaleInput(zoom, setZoom);

  const {
    previewApproversList,
    previewSigners,
    previewApprovers,
    filteredSigners,
    filteredApprovers,
  } = usePreviewApproversLists({
    signatures,
    approvals,
    activeVersionId,
    roleFilter,
    panelSearch,
  });

  const { pages, stamp } = useMemo(
    () => paginateHtml(html, fontSize),
    [html, fontSize]
  );

  const sheets = useMemo(() => {
    const s = [...pages];
    if (stamp) while (s.length <= stamp.pageIndex) s.push("");
    if (!s.length) s.push("");
    return s;
  }, [pages, stamp]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const signedCount = previewApproversList.filter((a) => a.signed).length;
  const totalCount = previewApproversList.length;
  const progressPct = totalCount > 0 ? Math.round((signedCount / totalCount) * 100) : 0;

  const zoomOut = () => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10));
  const zoomIn = () => setZoom((z) => Math.min(2.5, Math.round((z + 0.1) * 10) / 10));

  const scrollToPage = (idx: number) => {
    setCurrentPage(idx);
    refs.pageRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return {
    zoom,
    scaleInput: scale.scaleInput,
    showTaskPanel: panels.showTaskPanel,
    setShowTaskPanel: panels.setShowTaskPanel,
    signersOpen: panels.signersOpen,
    setSignersOpen: panels.setSignersOpen,
    approversOpen: panels.approversOpen,
    setApproversOpen: panels.setApproversOpen,
    versionsOpen: panels.versionsOpen,
    setVersionsOpen: panels.setVersionsOpen,
    attachmentsOpen: panels.attachmentsOpen,
    setAttachmentsOpen: panels.setAttachmentsOpen,
    previewAttachment,
    setPreviewAttachment,
    zoomedStampSrc,
    setZoomedStampSrc,
    currentPage,
    activeApprover,
    setActiveApprover,
    approversPanelOpen,
    setApproversPanelOpen,
    panelSearch,
    setPanelSearch,
    roleFilter,
    setRoleFilter,
    mappedAttachments,
    openSigners: panels.openSigners,
    openApprovers: panels.openApprovers,
    openVersions: panels.openVersions,
    openTask: panels.openTask,
    openAttachments: panels.openAttachments,
    sections: panels.sections,
    handleScaleInputChange: scale.handleScaleInputChange,
    handleScaleInputFocus: scale.handleScaleInputFocus,
    handleScaleInputBlur: scale.handleScaleInputBlur,
    handleScaleInputKeyDown: scale.handleScaleInputKeyDown,
    previewApproversList,
    previewSigners,
    previewApprovers,
    filteredSigners,
    filteredApprovers,
    pages,
    stamp,
    sheets,
    signedCount,
    totalCount,
    progressPct,
    zoomIn,
    zoomOut,
    scrollToPage,
  };
}

export type TIncomingPreviewState = ReturnType<typeof useIncomingPreviewState>;
