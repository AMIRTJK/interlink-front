import type { ImportanceLevel } from "../../../types";
import { withDocLayout, type DocLayout } from "@entities/correspondence";

interface IWithId {
  id: string;
}

interface IDraftPayloadParams {
  editorBody: string;
  subject: string;
  folder: string | number;
  docLayout: DocLayout;
  to: IWithId[];
  cc: IWithId[];
  approvers: IWithId[];
  finalSigner: IWithId | null;
  letterType: string | null;
  importance: ImportanceLevel;
  sourceCorrespondenceId: string | number | null;
  linkType: "reply" | "forward" | null;
}

export type TDraftPayload = {
  subject: string;
  body: string;
  recipients: { to: string[]; cc: string[] };
  approvals: string[];
  signatures: string[];
  folder_id?: number;
  system_folder?: string;
  document_type: string | null;
  priority: ImportanceLevel;
  source_correspondence_id?: number;
  link_type?: "reply" | "forward";
};

/**
 * Тело запроса сохранения черновика. Одна функция и для кнопки «Сохранить»,
 * и для пересохранения после подписи — иначе второй запрос терял папку.
 */
export const buildDraftPayload = ({
  editorBody,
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
}: IDraftPayloadParams): TDraftPayload => {
  const payload: TDraftPayload = {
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
    payload.source_correspondence_id = Number(sourceCorrespondenceId);
    payload.link_type = linkType;
  }

  return payload;
};
