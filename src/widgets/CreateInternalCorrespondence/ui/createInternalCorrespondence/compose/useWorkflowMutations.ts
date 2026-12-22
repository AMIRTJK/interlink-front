import { correspondencePermissionsKey } from "@entities/correspondence";
import { ApiRoutes } from "@shared/api";
import { CORRESPONDENCE_INVALIDATE_KEYS } from "@shared/config";
import { useMutationQuery } from "@shared/lib";

import type { TComposeDialogs } from "./useComposeDialogs";
import type { TDocumentData } from "./useDocumentData";
import type { TSigningState } from "./useSigningState";

type TParams = { id?: string | number } & Pick<TDocumentData, "refetchWorkflow"> &
  Pick<TSigningState, "setFinalSigner"> &
  Pick<TComposeDialogs, "setSent">;

interface IInviteRequest {
  docId: string | number;
  users: number[];
}

/**
 * Действия маршрута документа: версия для подписи, приглашения согласующего и
 * подписывающего, прикрепление входящих писем и отправка.
 */
export const useWorkflowMutations = ({
  id,
  refetchWorkflow,
  setFinalSigner,
  setSent,
}: TParams) => {
  const { mutate: selectVersionForSign, isPending: isSelectingVersion } =
    useMutationQuery<{ versionId: string | number }>({
      url: (requestData) =>
        ApiRoutes.SELECT_INTERNAL_VERISION_FOR_SIGN.replace(
          ":correspondenceId",
          String(id || ""),
        ).replace(":versionId", String(requestData.versionId)),
      method: "POST",
      messages: {
        suppressSuccessToast: true,
        invalidate: [
          ApiRoutes.GET_INTERNAL_VERSIONS.replace(":id", String(id || "")),
          ApiRoutes.GET_INTERNAL_BY_ID.replace(":id", String(id || "")),
          ...CORRESPONDENCE_INVALIDATE_KEYS,
        ],
      },
    });

  const handleSetVersionForSign = (clickedVersionId: string | number) => {
    selectVersionForSign({ versionId: clickedVersionId });
  };

  const { mutate: inviteSigner, isPending: isSignerInviting } =
    useMutationQuery<IInviteRequest>({
      url: (req) =>
        ApiRoutes.INTERNAL_INVITE_SIGNER?.replace(":id", String(req.docId)),
      method: "POST",
      messages: {
        success: "Подписывающий назначен",
        invalidate: [
          ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
          ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
          correspondencePermissionsKey(String(id || "")),
          ...CORRESPONDENCE_INVALIDATE_KEYS,
        ],
      },
      queryOptions: {
        onSuccess: () => {
          refetchWorkflow();
          setFinalSigner((prev) => (prev ? { ...prev, isInvited: true } : null));
        },
      },
    });

  const { mutate: inviteApprover, isPending: isApproverInviting } =
    useMutationQuery<IInviteRequest>({
      url: (req) =>
        ApiRoutes.INTERNAL_INVITE_APPROVER?.replace(":id", String(req.docId)),
      method: "POST",
      messages: {
        success: "Согласующий приглашен",
        invalidate: [
          ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
          ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
          correspondencePermissionsKey(String(id || "")),
          ...CORRESPONDENCE_INVALIDATE_KEYS,
        ],
      },
      queryOptions: { onSuccess: () => refetchWorkflow() },
    });

  const { mutate: attachIncoming } = useMutationQuery<{ incoming_id: string }>({
    url: id
      ? ApiRoutes.ATTACH_INTERNAL_INCOMING?.replace(":id", String(id))
      : "",
    method: "POST",
    messages: {
      success: "Письмо прикреплено",
      invalidate: [
        ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
        ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
        ...CORRESPONDENCE_INVALIDATE_KEYS,
      ],
    },
    queryOptions: { onSuccess: () => refetchWorkflow() },
  });

  const { mutate: sendCorrespondence, isPending: isSending } =
    useMutationQuery<Record<string, never>>({
      url: ApiRoutes.SEND_INTERNAL.replace(":id", String(id || "")),
      method: "POST",
      messages: {
        success: "Письмо успешно отправлено",
        invalidate: [
          ApiRoutes.INTERNAL_GET_WORKFLOW,
          ApiRoutes.GET_INTERNAL_BY_ID.replace(":id", String(id || "")),
          correspondencePermissionsKey(String(id || "")),
        ],
      },
      queryOptions: {
        onSuccess: () => {
          setSent(true);
        },
      },
    });

  return {
    isSelectingVersion,
    handleSetVersionForSign,
    inviteSigner,
    isSignerInviting,
    inviteApprover,
    isApproverInviting,
    attachIncoming,
    sendCorrespondence,
    isSending,
  };
};

export type TWorkflowMutations = ReturnType<typeof useWorkflowMutations>;
