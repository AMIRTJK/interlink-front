import { useRef, useEffect, useMemo } from "react";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  correspondencePermissionsKey,
  useCorrespondenceUserContext,
  mapServerAttachment,
  normalizeSignatures,
  type AttachedFile,
  type ICorrespondenceStructureResponse,
  type ICorrespondenceWorkflowResponse,
} from "@entities/correspondence";
import { normalizeVisors, VISOR_INVITE_HINT } from "../model";
import {
  RegistryItem,
  ACTION_MENU_ITEMS,
  NO_PERMISSION_HINT,
} from "./incomingViewModel";
import { useIncomingVersions } from "./useIncomingVersions";
import { buildIncomingLetterMeta } from "./incomingViewMeta";

interface IAssignmentsPayload {
  items?: unknown[];
  assignments?: unknown[];
}

/** Поручения приходят массивом либо списком внутри `items`/`assignments`. */
interface IAssignmentsResponse {
  data?: IAssignmentsPayload | (unknown[] & IAssignmentsPayload);
  items?: unknown[];
}

export function useIncomingViewData(
  item: RegistryItem,
  activeVersionId: number | string | null
) {
  const mappedAttachments: AttachedFile[] = (item.attachments || []).map(
    (att) => mapServerAttachment(att, item.id)
  );

  const userContext = useCorrespondenceUserContext(item?.id, { source: item });

  const { data: workflowResponse } = useGetQuery<
    Record<string, unknown>,
    ICorrespondenceWorkflowResponse
  >({
    url: item?.id
      ? ApiRoutes.INTERNAL_GET_WORKFLOW.replace(":id", String(item.id))
      : "",
    useToken: true,
    options: { enabled: !!item?.id, refetchOnWindowFocus: false },
  });

  const { data: rawStructureData } = useGetQuery<
    Record<string, unknown>,
    ICorrespondenceStructureResponse
  >({
    url: item?.id
      ? ApiRoutes.GET_INTERNAL_STRUCTURE.replace(":id", String(item.id))
      : "",
    useToken: true,
    options: { enabled: !!item?.id, refetchOnWindowFocus: false },
  });

  const relatedDocs = rawStructureData?.data?.related_documents || [];

  const { data: assignmentsData } = useGetQuery<
    Record<string, unknown>,
    IAssignmentsResponse
  >({
    url: item?.id
      ? ApiRoutes.INTERNAL_ASSIGNMENTS.replace(":id", String(item.id))
      : "",
    useToken: true,
    options: { enabled: !!item?.id, refetchOnWindowFocus: false },
  });

  const itemAssignments = item.assignments || [];
  const assignmentsCount =
    itemAssignments.length > 0
      ? itemAssignments.length
      : assignmentsData?.data?.items?.length ||
        assignmentsData?.data?.assignments?.length ||
        assignmentsData?.items?.length ||
        (Array.isArray(assignmentsData?.data) ? assignmentsData.data.length : 0);

  const signatures = useMemo(
    () => normalizeSignatures(workflowResponse?.data?.signatures || []),
    [workflowResponse?.data?.signatures],
  );
  const approvals = workflowResponse?.data?.approvals || [];

  // Контекстные права документа главнее плоских флагов письма: они учитывают
  // роль пользователя именно в этом документе. Флаги остаются запасным
  // вариантом, пока бэкенд не отдал current_user_context.
  const canInviteVisor = userContext.isResolved
    ? userContext.can("invite_visor")
    : item.can_invite_visor === true;
  const canCreateAssignment = userContext.isResolved
    ? userContext.can("create_assignment")
    : item.can_create_assignment !== false;
  const itemVisors = normalizeVisors({ data: item.visors });
  const isVisorsAvailable =
    canInviteVisor ||
    userContext.isVisor ||
    item.is_visor === true ||
    itemVisors.length > 0;

  const { data: visorsResponse, isLoading: loadingVisors } = useGetQuery({
    url: item?.id
      ? ApiRoutes.INTERNAL_VISORS.replace(":id", String(item.id))
      : "",
    useToken: true,
    options: {
      enabled: !!item?.id && isVisorsAvailable,
      refetchOnWindowFocus: false,
    },
  });

  const visors = visorsResponse ? normalizeVisors(visorsResponse) : itemVisors;

  const { mutate: markRead } = useMutationQuery({
    method: "POST",
    url: item?.id
      ? ApiRoutes.READ_INTERNAL.replace(":id", String(item.id))
      : "",
    messages: {
      suppressSuccessToast: true,
      invalidate: [
        ApiRoutes.GET_INTERNAL_INCOMING,
        ApiRoutes.GET_INTERNAL_COUNTERS,
      ],
    },
  });

  const markedReadIdRef = useRef<string | number | null>(null);

  useEffect(() => {
    if (!item?.id || markedReadIdRef.current === item.id) return;
    markedReadIdRef.current = item.id;
    markRead({});
  }, [item?.id, markRead]);

  const { mutate: seenMutate } = useMutationQuery({
    method: "POST",
    url: item?.id
      ? ApiRoutes.ACKNOWLEDGE_INTERNAL.replace(":id", String(item.id))
      : "",
    messages: {
      success: "Вы успешно ознакомились с документом",
      error: "Не удалось отметить ознакомление",
      invalidate: item?.id
        ? [
            ApiRoutes.INTERNAL_GET_WORKFLOW.replace(":id", String(item.id)),
            correspondencePermissionsKey(item.id),
          ]
        : [],
    },
  });

  const isAcknowledged =
    item.is_unread === false ||
    (item.recipients &&
      item.recipients.some(
        (r) => r.read_at !== null && r.read_at !== undefined
      ));

  const visibleActionItems = ACTION_MENU_ITEMS.filter(
    (menuItem) => menuItem.id !== "visor" || canInviteVisor
  ).map((menuItem) => {
    const isTaskBlocked = menuItem.id === "task" && !canCreateAssignment;
    // Пункт «Поручение» уже объясняет себя подсказкой про визирующего —
    // общий текст про роль показываем только остальным действиям.
    const isBlockedByRole = !isTaskBlocked && !userContext.can(menuItem.action);

    let hint: string | undefined;
    if (isTaskBlocked) hint = VISOR_INVITE_HINT;
    else if (isBlockedByRole) hint = NO_PERMISSION_HINT;

    return {
      ...menuItem,
      disabled: isTaskBlocked || isBlockedByRole,
      hint,
    };
  });

  const {
    docVersions,
    signedVersionId,
    activeVersion,
    documentBody,
    isResolvingBody,
  } = useIncomingVersions(item, workflowResponse, activeVersionId);

  const {
    ccRecipientsList,
    senderName,
    senderInitials,
    inboundNumber,
    formattedSentDate,
    acknowledgedUsers,
    repliedUsers,
    forwardedUsers,
  } = buildIncomingLetterMeta(item);

  return {
    userContext,
    mappedAttachments,
    relatedDocs,
    assignmentsCount,
    signatures,
    approvals,
    canInviteVisor,
    canCreateAssignment,
    isVisorsAvailable,
    visors,
    loadingVisors: Boolean(loadingVisors),
    seenMutate,
    isAcknowledged,
    visibleActionItems,
    docVersions,
    signedVersionId,
    activeVersion,
    documentBody,
    isResolvingBody,
    senderName,
    senderInitials,
    inboundNumber,
    formattedSentDate,
    ccRecipientsList,
    acknowledgedUsers,
    repliedUsers,
    forwardedUsers,
  };
}
