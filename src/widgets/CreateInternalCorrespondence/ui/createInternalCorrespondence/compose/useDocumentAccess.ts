import {
  useCorrespondenceUserContext,
  pickActiveSignature,
  type ICorrespondenceDetails,
} from "@entities/correspondence";
import { tokenControl } from "@shared/lib";

import type { TActiveVersion } from "./useActiveVersion";
import type { TDocumentData } from "./useDocumentData";

type TParams = {
  id?: string | number;
  initialData?: ICorrespondenceDetails;
} & Pick<
  TDocumentData,
  "rawWorkflowData"
> &
  Pick<TActiveVersion, "isOldVersionSelected">;

/**
 * Роль пользователя в документе и производные флаги: что ему можно делать и
 * открыт ли документ только на чтение.
 */
export const useDocumentAccess = ({
  id,
  initialData,
  rawWorkflowData,
  isOldVersionSelected,
}: TParams) => {
  const isAlreadySent = initialData?.item?.status === "sent";

  const currentUserId = tokenControl.getUserId() || tokenControl.getUserData()?.id;

  // Динамическая роль пользователя в этом документе: она не зависит от
  // глобального RBAC и решает, какие действия над письмом ему показывать.
  const userContext = useCorrespondenceUserContext(id, { source: initialData });
  const refetchUserContext = userContext.refetch;
  const canEditDocument = userContext.can("edit");
  const canSendDocument = userContext.can("send");
  const canSignDocument = userContext.can("sign");
  const canApproveDocument = userContext.can("approve");
  const canCancelSignature = userContext.can("cancel_signature");

  const pendingSignature = rawWorkflowData?.data?.signatures?.find(
    (sig) => sig.status === "pending"
  );
  const isCurrentSigner = pendingSignature && currentUserId && String(currentUserId) === String(pendingSignature.user_id || pendingSignature.user?.id);
  const canDecline =
    !!pendingSignature && !!isCurrentSigner && userContext.can("decline_signature");

  const isSigned = rawWorkflowData?.data?.signatures?.some(
    (sig) => sig.status === "signed",
  );

  // Роль без права edit смотрит документ только на чтение — иначе пользователь
  // правил бы текст, который всё равно некуда сохранить.
  const isReadOnly = isSigned || isOldVersionSelected || !canEditDocument;

  // Смотрим только подпись актуального подписанта — ту же, что показывает его
  // карточка. При смене подписанта бэкенд не отзывает приглашение прежнего, и
  // проверка «подписаны все» навсегда блокировала бы отправку.
  const isActiveSignatureSigned =
    pickActiveSignature(rawWorkflowData?.data?.signatures ?? [])?.status ===
    "signed";

  return {
    isAlreadySent,
    currentUserId,
    refetchUserContext,
    canEditDocument,
    canSendDocument,
    canSignDocument,
    canApproveDocument,
    canCancelSignature,
    canDecline,
    isSigned,
    isReadOnly,
    isActiveSignatureSigned,
  };
};

export type TDocumentAccess = ReturnType<typeof useDocumentAccess>;
