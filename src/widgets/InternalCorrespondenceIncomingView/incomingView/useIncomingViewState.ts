import { useState, type RefObject } from "react";
import { useNavigate } from "react-router-dom";
import type {
  TCorrespondenceAction,
  AttachedFile,
} from "@entities/correspondence";
import { AppRoutes } from "@shared/config";
import { type ToolbarSection } from "../EditorToolbar";
import type { IVisorUser } from "../model";
import { RegistryItem, TActionId, ACTION_MENU_ITEMS } from "./incomingViewModel";
import { useActionMenu } from "./useActionMenu";
import { useIncomingPanelsFollow } from "./useIncomingPanelsFollow";

interface IDataArgs {
  item: RegistryItem;
  canCreateAssignment: boolean;
  canInviteVisor: boolean;
  can: (action: TCorrespondenceAction) => boolean;
  visors: IVisorUser[];
  isVisorsAvailable: boolean;
  assignmentsCount: number;
  mappedAttachments: AttachedFile[];
  isResolvingBody: boolean;
  documentBody: string;
  senderName: string;
  formattedSentDate: string;
  inboundNumber: string;
  seenMutate: (variables: Record<string, never>) => void;
  activeVersionId?: number | string | null;
  setActiveVersionId?: (id: number | string | null) => void;
  actionMenuRef: RefObject<HTMLDivElement | null>;
  rootScrollRef: RefObject<HTMLDivElement | null>;
  stickyHeaderRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  panelsGroupRef: RefObject<HTMLDivElement | null>;
}

export function useIncomingViewState(data: IDataArgs) {
  const navigate = useNavigate();
  const [showPreview, setShowPreview] = useState(false);

  const { showActionMenu, setShowActionMenu } = useActionMenu(data.actionMenuRef);
  const [showTaskPanel, setShowTaskPanel] = useState(false);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [showInviteVisor, setShowInviteVisor] = useState(false);
  const [visorsOpen, setVisorsOpen] = useState(false);
  const [signersOpen, setSignersOpen] = useState(false);
  const [approversOpen, setApproversOpen] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [internalActiveVersionId, setInternalActiveVersionId] = useState<
    number | string | null
  >(null);
  const activeVersionId =
    data.activeVersionId !== undefined
      ? data.activeVersionId
      : internalActiveVersionId;
  const setActiveVersionId =
    data.setActiveVersionId || setInternalActiveVersionId;
  const [previewAttachment, setPreviewAttachment] = useState<AttachedFile | null>(null);
  const [showVisorNotice, setShowVisorNotice] = useState(false);

  const [panelsInToolbar, setPanelsInToolbar] = useState(false);

  useIncomingPanelsFollow({
    documentBody: data.documentBody,
    isResolvingBody: data.isResolvingBody,
    panelsInToolbar,
    rootScrollRef: data.rootScrollRef,
    stickyHeaderRef: data.stickyHeaderRef,
    canvasRef: data.canvasRef,
    panelsGroupRef: data.panelsGroupRef,
  });

  const closeAllPanels = () => {
    setSignersOpen(false);
    setApproversOpen(false);
    setVersionsOpen(false);
    setShowTaskPanel(false);
    setAttachmentsOpen(false);
    setVisorsOpen(false);
  };

  const openSigners = () => {
    closeAllPanels();
    setSignersOpen(true);
  };
  const openApprovers = () => {
    closeAllPanels();
    setApproversOpen(true);
  };
  const openVersions = () => {
    closeAllPanels();
    setVersionsOpen(true);
  };
  // Панель только показывает поставленные поручения — открывать её можно всем.
  const openTask = () => {
    closeAllPanels();
    setShowTaskPanel(true);
  };
  const openAttachments = () => {
    closeAllPanels();
    setAttachmentsOpen(true);
  };
  const openVisors = () => {
    closeAllPanels();
    setVisorsOpen(true);
  };

  const handleAction = (id: TActionId) => {
    setShowActionMenu(false);

    // Страховка от клика по действию, которого нет у роли пользователя в
    // документе: пункт меню уже задизейблен, но обработчик зовут и по клавише.
    const menuItem = ACTION_MENU_ITEMS.find((action) => action.id === id);
    if (menuItem && !data.can(menuItem.action)) return;

    if (id === "seen") {
      data.seenMutate({});
      return;
    }
    if (id === "visor") {
      setShowInviteVisor(true);
      return;
    }
    if (id === "task") {
      if (!data.canCreateAssignment || data.visors.length === 0) {
        setShowVisorNotice(true);
        return;
      }
      setShowCreateAssignment(true);
      return;
    }
    navigate(AppRoutes.INTERNAL_OUTGOING_CREATE, {
      state: {
        composeMode: id,
        sourceLetter: {
          id: data.item.id,
          subject: data.item.subject,
          creator: data.item.creator,
          senderName: data.senderName,
          date: data.formattedSentDate,
          status: data.item.status,
          priority: data.item.priority,
          inboundNumber: data.inboundNumber,
          body: data.documentBody,
        },
      },
    });
  };

  const sections: ToolbarSection[] = [
    ...(data.isVisorsAvailable
      ? [
          {
            key: "visors",
            label: "Визирующие",
            dotClass: "bg-violet-500",
            badge: data.visors.length > 0 ? data.visors.length : undefined,
            isOpen: visorsOpen,
            onToggle: () => (visorsOpen ? setVisorsOpen(false) : openVisors()),
          },
        ]
      : []),
    {
      key: "task",
      label: "Поручение",
      dotClass: "bg-indigo-500",
      badge: data.assignmentsCount > 0 ? data.assignmentsCount : undefined,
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
      badge: data.mappedAttachments.length > 0 ? data.mappedAttachments.length : undefined,
      isOpen: attachmentsOpen,
      onToggle: () => (attachmentsOpen ? setAttachmentsOpen(false) : openAttachments()),
    },
  ];

  return {
    showPreview,
    setShowPreview,
    showActionMenu,
    setShowActionMenu,
    showTaskPanel,
    showCreateAssignment,
    setShowCreateAssignment,
    showInviteVisor,
    setShowInviteVisor,
    setShowTaskPanel,
    visorsOpen,
    setVisorsOpen,
    signersOpen,
    setSignersOpen,
    approversOpen,
    setApproversOpen,
    versionsOpen,
    setVersionsOpen,
    attachmentsOpen,
    setAttachmentsOpen,
    detailsOpen,
    setDetailsOpen,
    activeVersionId,
    setActiveVersionId,
    previewAttachment,
    setPreviewAttachment,
    showVisorNotice,
    setShowVisorNotice,
    panelsInToolbar,
    setPanelsInToolbar,
    openSigners,
    openApprovers,
    openVersions,
    openTask,
    openAttachments,
    openVisors,
    handleAction,
    sections,
  };
}
