import type { useDraftMutations } from "../useDraftMutations";

import { buildDraftPayload } from "./buildDraftPayload";
import type { TComposeSource } from "./useComposeSource";
import type { TEditorCore } from "@entities/correspondence";
import type { TEditorDocState } from "./useEditorDocState";
import type { TLetterDraftState } from "./useLetterDraftState";
import type { TLetterMeta } from "./useLetterMeta";
import type { TPageLayout } from "./usePageLayout";
import type { TRecipients } from "./useRecipients";
import type { TSigningState } from "./useSigningState";

type TParams = Pick<ReturnType<typeof useDraftMutations>, "saveDraft"> &
  Pick<TEditorDocState, "editorContent"> &
  Pick<TEditorCore, "getCleanEditorHtml"> &
  Pick<TLetterDraftState, "subject" | "folder"> &
  Pick<TPageLayout, "docLayout"> &
  Pick<TRecipients, "to" | "cc"> &
  Pick<TSigningState, "approvers" | "finalSigner"> &
  Pick<TLetterMeta, "letterType" | "importance"> &
  Pick<TComposeSource, "sourceCorrespondenceId" | "linkType">;

/** Кнопка «Сохранить»: собирает тело запроса черновика из состояния формы. */
export const useSaveDraftClick = ({
  saveDraft,
  editorContent,
  getCleanEditorHtml,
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
}: TParams) => {
  const onSaveClick = async () => {
    saveDraft(
      buildDraftPayload({
        editorBody: editorContent || getCleanEditorHtml(),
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
    );
  };

  return { onSaveClick };
};
