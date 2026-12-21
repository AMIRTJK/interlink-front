import { correspondencePermissionsKey } from "@entities/correspondence";
import { ApiRoutes } from "@shared/api";
import { CORRESPONDENCE_INVALIDATE_KEYS } from "@shared/config";
import { toast, useMutationQuery } from "@shared/lib";

import { withDocLayout } from "../docLayout";
import { DS_STAMP_DEFAULT_WIDTH, buildEmbeddedStampHtml } from "../stampGeometry";
import type { useDraftMutations } from "../useDraftMutations";

import type { TComposeDialogs } from "./useComposeDialogs";
import type { TComposeRefs } from "./useComposeRefs";
import type { TComposeSource } from "./useComposeSource";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorCore } from "./useEditorCore";
import type { TEditorDocState } from "./useEditorDocState";
import type { TLetterDraftState } from "./useLetterDraftState";
import type { TLetterMeta } from "./useLetterMeta";
import type { TPageLayout } from "./usePageLayout";
import type { TRecipients } from "./useRecipients";
import type { TSignatureErrors } from "./useSignatureErrors";
import type { TSigningState } from "./useSigningState";

type TParams = { id?: string | number } & Pick<
  ReturnType<typeof useDraftMutations>,
  "saveDraft"
> &
  Pick<TSignatureErrors, "handleSignatureRequestError"> &
  Pick<TComposeDialogs, "setShowCancelSignConfirm"> &
  Pick<TDocumentData, "refetchVersions"> &
  Pick<TComposeRefs, "editorRef"> &
  Pick<
    TSigningState,
    | "stampVisible"
    | "setStampVisible"
    | "stampSize"
    | "stampPos"
    | "finalSigner"
    | "setFinalSigner"
    | "approvers"
  > &
  Pick<TEditorDocState, "setEditorContent"> &
  Pick<TEditorCore, "getCleanEditorHtml" | "resetHistory"> &
  Pick<TLetterDraftState, "subject"> &
  Pick<TPageLayout, "docLayout"> &
  Pick<TRecipients, "to" | "cc"> &
  Pick<TLetterMeta, "letterType" | "importance"> &
  Pick<TComposeSource, "sourceCorrespondenceId" | "linkType">;

/**
 * Запросы подписи: параметры подписи, подтверждение (со вшиванием штампа ЭЦП
 * и пересохранением тела письма) и отмена подписи.
 */
export const useSignatureMutations = ({
  id,
  saveDraft,
  handleSignatureRequestError,
  setShowCancelSignConfirm,
  refetchVersions,
  editorRef,
  stampVisible,
  setStampVisible,
  stampSize,
  stampPos,
  finalSigner,
  setFinalSigner,
  approvers,
  setEditorContent,
  getCleanEditorHtml,
  resetHistory,
  subject,
  docLayout,
  to,
  cc,
  letterType,
  importance,
  sourceCorrespondenceId,
  linkType,
}: TParams) => {
  const { mutateAsync: signaturesPayloadAsync } = useMutationQuery<any>({
    url: ApiRoutes.INTERNAL_SIGNATURES_PAYLOAD?.replace(
      ":id",
      String(id || ""),
    ),
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      suppressErrorToast: true,
    },
    queryOptions: {
      onError: handleSignatureRequestError,
    },
  });

  const { mutate: signaturesCancel, isPending: isCancellingSign } =
    useMutationQuery<any>({
      url: ApiRoutes.INTERNAL_SIGNATURES_CANCEL?.replace(
        ":id",
        String(id || ""),
      ),
      method: "POST",
      messages: {
        suppressSuccessToast: true,
        invalidate: [
          ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
          ApiRoutes.GET_INTERNAL_VERSIONS?.replace(":id", String(id || "")),
          ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
          correspondencePermissionsKey(String(id || "")),
          ...CORRESPONDENCE_INVALIDATE_KEYS,
        ],
      },
      queryOptions: {
        onSuccess: () => {
          toast.success("Подпись отменена. Создана новая версия документа.");
          setShowCancelSignConfirm(false);
          refetchVersions();
        },
      },
    });

  const handleConfirmCancelSignature = (reasonText: string) => {
    signaturesCancel({
      reason: reasonText || undefined,
    });
  };

  const { mutate: signaturesConfirm } = useMutationQuery<any>({
    url: ApiRoutes.INTERNAL_SIGNATURES_CONFIRM?.replace(
      ":id",
      String(id || ""),
    ),
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      suppressErrorToast: true,
      invalidate: [
        ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
        correspondencePermissionsKey(String(id || "")),
        ...CORRESPONDENCE_INVALIDATE_KEYS,
      ],
    },
    queryOptions: {
      onError: handleSignatureRequestError,
      onSuccess: (_data, variables) => {
        if (variables?.status === "declined") {
          toast.success("Документ успешно отклонен");
          return;
        }

        toast.success("Документ успешно подписан");
        setFinalSigner((prev) =>
          prev ? { ...prev, dsApplied: true, dsLoading: false } : null,
        );

        if (editorRef.current && stampVisible) {
          if (
            !editorRef.current.innerHTML.includes('data-signature-stamp="true"')
          ) {
            const stampHTML = buildEmbeddedStampHtml({
              width:
                typeof stampSize.width === "number"
                  ? stampSize.width
                  : DS_STAMP_DEFAULT_WIDTH,
              x: stampPos.x,
              y: stampPos.y,
              signerName: finalSigner?.name || "Неизвестно",
              signerInitials: finalSigner?.initials || "НА",
            });

            editorRef.current.innerHTML += stampHTML;
            // innerHTML-присвоение идёт мимо onInput — синхронизируем стейт,
            // чтобы сохранение/предпросмотр видели тело письма со штампом.
            setEditorContent(getCleanEditorHtml());
            // Подписанное состояние — новая точка отсчёта истории: отмена не
            // должна убирать вшитый штамп ЭЦП.
            resetHistory();
          }
        }

        setStampVisible(false);

        // ВАЖНО: Принудительно вызываем API сохранения, чтобы бэкенд получил новый body с картинкой
        const editorBody = getCleanEditorHtml();
        const requestPayload: any = {
          subject,
          body: withDocLayout(editorBody, docLayout),
          recipients: {
            to: to.map((r) => r.id),
            cc: cc.map((r) => r.id),
          },
          approvals: approvers.map((a) => a.id),
          signatures: finalSigner ? [finalSigner.id] : [],
          document_type: letterType,
          priority: importance,
        };

        // source_correspondence_id и link_type передаём только вместе.
        if (sourceCorrespondenceId != null && linkType) {
          requestPayload.source_correspondence_id = Number(sourceCorrespondenceId);
          requestPayload.link_type = linkType;
        }

        if (id) saveDraft(requestPayload, { suppressToast: true });
      },
    },
  });

  return {
    signaturesPayloadAsync,
    isCancellingSign,
    handleConfirmCancelSignature,
    signaturesConfirm,
  };
};

export type TSignatureMutations = ReturnType<typeof useSignatureMutations>;
