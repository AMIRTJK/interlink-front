import { correspondencePermissionsKey } from "@entities/correspondence";
import { ApiRoutes } from "@shared/api";
import { CORRESPONDENCE_INVALIDATE_KEYS } from "@shared/config";
import { toast, useMutationQuery } from "@shared/lib";

import { DS_STAMP_DEFAULT_WIDTH, buildEmbeddedStampHtml } from "../stampGeometry";
import type { useDraftMutations } from "../useDraftMutations";

import { buildDraftPayload } from "./buildDraftPayload";
import type { TComposeDialogs } from "./useComposeDialogs";
import type { TComposeRefs } from "./useComposeRefs";
import type { TComposeSource } from "./useComposeSource";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorCore } from "@entities/correspondence";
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
  Pick<TLetterDraftState, "subject" | "folder"> &
  Pick<TPageLayout, "docLayout"> &
  Pick<TRecipients, "to" | "cc"> &
  Pick<TLetterMeta, "letterType" | "importance"> &
  Pick<TComposeSource, "sourceCorrespondenceId" | "linkType">;

interface ISignaturePayloadRequest {
  action: "sign";
  version_id: number | string;
}

interface ISignaturePayload {
  signature_id?: number | string;
  nonce?: string;
}

interface ISignatureConfirmRequest {
  signature_id: number | string;
  nonce: string;
  version_id: number | string;
  status: "signed" | "declined";
  reason?: string;
  method: "simple";
}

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
  folder,
  docLayout,
  to,
  cc,
  letterType,
  importance,
  sourceCorrespondenceId,
  linkType,
}: TParams) => {
  const { mutateAsync: signaturesPayloadAsync } = useMutationQuery<
    ISignaturePayloadRequest,
    ISignaturePayload,
    ISignaturePayload
  >({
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
    useMutationQuery<{ reason?: string }>({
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

  const { mutate: signaturesConfirm } = useMutationQuery<ISignatureConfirmRequest>({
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
          prev
            ? {
                ...prev,
                dsApplied: true,
                dsLoading: false,
                signedAt: prev.signedAt || new Date().toISOString(),
              }
            : null,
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
              signerId: finalSigner?.id,
              certSerial: finalSigner?.certSerial,
              validUntil: finalSigner?.validUntil,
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
        if (id)
          saveDraft(
            buildDraftPayload({
              editorBody: getCleanEditorHtml(),
              subject,
              folder,
              docLayout,
              to,
              cc,
              approvers,
              finalSigner,
              letterType,
              importance,
              sourceCorrespondenceId,
              linkType,
            }),
            { suppressToast: true },
          );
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
