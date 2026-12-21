import { useState } from "react";

import { toast } from "@shared/lib";

import type { TActiveVersion } from "./useActiveVersion";
import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeSender } from "./useComposeSender";
import type { TDocumentAccess } from "./useDocumentAccess";
import type { TSignatureMutations } from "./useSignatureMutations";
import type { TSigningState } from "./useSigningState";

type TParams = { id?: string | number } & Pick<TActiveVersion, "activeVersion"> &
  Pick<TSignatureMutations, "signaturesPayloadAsync" | "signaturesConfirm"> &
  Pick<TComposeSender, "docCreator"> &
  Pick<
    TSigningState,
    "finalSigner" | "setFinalSigner" | "stampVisible" | "setStampVisible"
  > &
  Pick<TDocumentAccess, "canSignDocument"> &
  Pick<TAuthorshipView, "isActiveVersionForSign">;

/** Действия подписывающего: подписать, отклонить, назначить себя. */
export const useSignActions = ({
  id,
  activeVersion,
  signaturesPayloadAsync,
  signaturesConfirm,
  docCreator,
  finalSigner,
  setFinalSigner,
  stampVisible,
  setStampVisible,
  canSignDocument,
  isActiveVersionForSign,
}: TParams) => {
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);

  const handleDeclineClick = () => {
    setShowDeclineModal(true);
  };

  const handleConfirmDecline = async (reasonText: string) => {
    if (signVersionId == null) {
      toast.error("Не удалось определить версию документа. Обновите страницу.");
      return;
    }

    setIsDeclining(true);
    try {
      const payloadData = await signaturesPayloadAsync({
        action: "sign",
        version_id: signVersionId,
      });
      if (payloadData?.signature_id && payloadData?.nonce) {
        signaturesConfirm({
          signature_id: payloadData.signature_id,
          nonce: payloadData.nonce,
          version_id: signVersionId,
          status: "declined",
          reason: reasonText,
          method: "simple",
        });
        setShowDeclineModal(false);
      } else {
        toast.error("Не удалось получить параметры для отклонения");
      }
    } catch (error) {
      // Сообщение уже показал onError мутации payload.
      console.error("Ошибка при отклонении документа:", error);
    } finally {
      setIsDeclining(false);
    }
  };

  const assignSelfAsSigner = () => {
    if (!docCreator) return;
    setFinalSigner({
      id: String(docCreator.id),
      isInvited: false,
      name: docCreator.full_name,
      role: docCreator.position || "Автор документа",
      initials: docCreator.full_name
        .split(" ")
        .map((n: string) => n[0])
        .slice(0, 2)
        .join(""),
      color: "bg-purple-100 text-purple-700 dark:bg-purple-900/35 dark:text-purple-400",
      dsApplied: false,
      dsLoading: false,
    });
  };

  // Версия, на которую ставится подпись, — та, которую подписант видит в
  // холсте. Сервер её проверяет, поэтому подставлять последнюю нельзя.
  const signVersionId = activeVersion?.id ?? null;

  const applyFinalDS = async () => {
    if (!id || !finalSigner) return;
    if (!canSignDocument) return;
    // Подписать можно только версию, выбранную «Для подписи». Иначе ЭЦП ушла бы
    // на одну версию, а штамп остался бы на открытой в редакторе другой версии.
    if (!isActiveVersionForSign) return;
    if (signVersionId == null) {
      toast.error("Не удалось определить версию документа. Обновите страницу.");
      return;
    }

    if (!stampVisible) {
      setStampVisible(true);
    }

    setFinalSigner((prev) => (prev ? { ...prev, dsLoading: true } : null));

    try {
      const payloadData = await signaturesPayloadAsync({
        action: "sign",
        version_id: signVersionId,
      });
      if (payloadData?.signature_id && payloadData?.nonce) {
        signaturesConfirm({
          signature_id: payloadData.signature_id,
          nonce: payloadData.nonce,
          version_id: signVersionId,
          status: "signed",
          method: "simple",
        });
      } else {
        console.error("Отсутствуют signature_id или nonce в ответе");
        setFinalSigner((prev) => (prev ? { ...prev, dsLoading: false } : null));
      }
    } catch (error) {
      console.error("Ошибка при подписании:", error);
      setFinalSigner((prev) => (prev ? { ...prev, dsLoading: false } : null));
    }
  };

  return {
    showDeclineModal,
    setShowDeclineModal,
    isDeclining,
    handleDeclineClick,
    handleConfirmDecline,
    assignSelfAsSigner,
    applyFinalDS,
  };
};
