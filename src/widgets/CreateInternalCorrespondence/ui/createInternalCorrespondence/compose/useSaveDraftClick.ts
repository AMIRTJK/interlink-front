import { withDocLayout } from "../docLayout";
import type { useDraftMutations } from "../useDraftMutations";

import type { TComposeSource } from "./useComposeSource";
import type { TEditorCore } from "./useEditorCore";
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
    const editorBody = editorContent || getCleanEditorHtml();

    const requestPayload: any = {
      subject,
      // Раскладку линейки версионируем вместе с телом — иначе после сохранения
      // и переключения версий поля возвращались бы к дефолтным.
      body: withDocLayout(editorBody, docLayout),
      recipients: {
        to: to.map((r) => r.id),
        cc: cc.map((r) => r.id),
      },
      approvals: approvers.map((a) => a.id),
      signatures: finalSigner ? [finalSigner.id] : [],
      folder_id: typeof folder === "number" ? folder : undefined,
      system_folder: typeof folder === "string" ? folder : undefined,
      document_type: letterType,
      priority: importance,
    };

    // source_correspondence_id и link_type передаём только вместе.
    if (sourceCorrespondenceId != null && linkType) {
      requestPayload.source_correspondence_id = Number(sourceCorrespondenceId);
      requestPayload.link_type = linkType;
    }

    saveDraft(requestPayload);
  };

  return { onSaveClick };
};
