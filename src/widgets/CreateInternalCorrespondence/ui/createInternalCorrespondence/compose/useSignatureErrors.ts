import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
  SIGN_VERSION_CONFLICT_MESSAGE,
  SIGN_VERSION_CONFLICT_STATUS,
  SIGN_VERSION_REJECTED_MESSAGE,
  buildRequestErrorMessage,
  extractServerErrorMessage,
  getResponseStatus,
  isPermissionBlockedError,
  isSignVersionError,
  resolveSelectedSignVersionId,
} from "@entities/correspondence";
import { ApiRoutes } from "@shared/api";
import { toast } from "@shared/lib";

import type { TActiveVersion } from "./useActiveVersion";
import type { TDocumentAccess } from "./useDocumentAccess";
import type { TDocumentData } from "./useDocumentData";
import type { TSigningState } from "./useSigningState";

type TParams = { id?: string | number } & Pick<
  TDocumentData,
  "allVersions" | "refetchVersions" | "refetchWorkflow"
> &
  Pick<TActiveVersion, "setActiveVersionId"> &
  Pick<TDocumentAccess, "refetchUserContext"> &
  Pick<TSigningState, "setFinalSigner">;

/** Обработка ошибок запросов подписи, включая конфликт версии. */
export const useSignatureErrors = ({
  id,
  allVersions,
  refetchVersions,
  refetchWorkflow,
  setActiveVersionId,
  refetchUserContext,
  setFinalSigner,
}: TParams) => {
  const queryClient = useQueryClient();

  // Сервер ответил, что выбранная версия изменилась (409) или не подошла (422):
  // обновляем документ, версии и права, открываем актуальную версию и ждём
  // нового нажатия «Подписать» — переподписывать за подписанта нельзя.
  const handleSignatureVersionError = useCallback(
    (error: unknown): boolean => {
      if (!isSignVersionError(error)) return false;

      const isConflict =
        getResponseStatus(error) === SIGN_VERSION_CONFLICT_STATUS;
      // Список версий ещё старый, поэтому id актуальной берём из ответа, если
      // он там есть; иначе переключение доедет после рефетча.
      const actualVersionId = resolveSelectedSignVersionId(error, allVersions);
      if (isConflict && actualVersionId != null) {
        setActiveVersionId(actualVersionId);
      }

      refetchVersions();
      refetchWorkflow();
      refetchUserContext();
      queryClient.invalidateQueries({
        queryKey: [
          ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
        ],
      });

      setFinalSigner((prev) => (prev ? { ...prev, dsLoading: false } : null));
      toast.error(
        isConflict
          ? SIGN_VERSION_CONFLICT_MESSAGE
          : extractServerErrorMessage(error) || SIGN_VERSION_REJECTED_MESSAGE,
      );
      return true;
    },
    [
      allVersions,
      refetchVersions,
      refetchWorkflow,
      refetchUserContext,
      queryClient,
      id,
      setActiveVersionId,
      setFinalSigner,
    ],
  );

  const handleSignatureRequestError = useCallback(
    (error: unknown) => {
      if (handleSignatureVersionError(error)) return;
      setFinalSigner((prev) => (prev ? { ...prev, dsLoading: false } : null));
      if (isPermissionBlockedError(error)) return;
      toast.error(
        buildRequestErrorMessage(
          error,
          "Не удалось выполнить действие с подписью",
        ),
      );
    },
    [handleSignatureVersionError, setFinalSigner],
  );

  return { handleSignatureRequestError };
};

export type TSignatureErrors = ReturnType<typeof useSignatureErrors>;
