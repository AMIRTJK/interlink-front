import type {
  IApprovalVersionSource,
  IApprovalVersionSummary,
} from "../approvalVersions/model";
import type { IServerAttachment } from "../attachments/model";
import type { IServerDocumentVersion } from "../documentVersions/model";
import type { IRelatedDocumentLink } from "../relatedDocs/model";

/**
 * Ответы ручек внутренней корреспонденции в том виде, в котором их читает
 * интерфейс. Обязательны только поля, к которым код обращается без проверки.
 */
export interface ICorrespondencePerson {
  id: number | string;
  full_name: string;
  position?: string | null;
  department?: string | null;
  photo_url?: string | null;
}

/** Реквизиты сертификата: имена полей у ручек различаются. */
interface ICertificateFields {
  cert_serial?: string | null;
  certificate_serial?: string | null;
  cert_valid_until?: string | null;
  valid_until?: string | null;
}

/** Подпись из /workflow; у приглашения пользователь может не прийти. */
export interface ICorrespondenceSignature extends ICertificateFields {
  id: number | string;
  status?: string;
  user_id?: number | string | null;
  user?: ICorrespondencePerson | null;
  approver?: ICorrespondencePerson | null;
  version_id?: number | string | null;
  payload_json?: { version_id?: number | string | null } | null;
  signed_at?: string | null;
  updated_at?: string | null;
  decline_reason?: string;
  reason?: string;
}

/** Подпись внутри самого письма: её пользователя читаем без проверки. */
export interface ICorrespondenceLetterSignature extends ICorrespondenceSignature {
  user: ICorrespondencePerson;
}

export interface ICorrespondenceApproval
  extends IApprovalVersionSource,
    ICertificateFields {
  id: number | string;
  status?: string;
  approver?: ICorrespondencePerson | null;
  user?: ICorrespondencePerson | null;
  note?: string | null;
  decided_at?: string | null;
  signed_at?: string | null;
  updated_at?: string | null;
}

/** GET /internal-correspondences/:id/workflow */
export interface ICorrespondenceWorkflowResponse {
  data?: {
    approvals?: ICorrespondenceApproval[];
    signatures?: ICorrespondenceSignature[];
    approval_version_summary?: IApprovalVersionSummary | null;
  };
}

/** GET /internal-correspondences/:id/versions */
export interface ICorrespondenceVersionsResponse {
  data?: { versions?: IServerDocumentVersion[] };
}

/** GET /internal-correspondences/:id/structure */
export interface ICorrespondenceStructureResponse {
  data?: { related_documents?: IRelatedDocumentLink[] };
}

/** Письмо, на которое отвечают или которое пересылают. */
export interface ICorrespondenceSourceDocument {
  id?: number | string;
  subject?: string;
  creator?: ICorrespondencePerson;
  sent_at?: string | null;
  created_at?: string | null;
  status?: string;
  reg_number?: string | null;
  tracking_number?: string | null;
}

/** Сохранённое письмо внутри ответа GET /internal-correspondences/:id. */
export interface ICorrespondenceLetter {
  id?: number | string;
  subject?: string;
  status?: string;
  priority?: "high" | "normal" | "low";
  document_type?: string | null;
  doc_date?: string;
  created_at?: string;
  reg_number?: string;
  creator?: ICorrespondencePerson | null;
  recipients?: { type?: string; user?: ICorrespondencePerson | null }[];
  approvals?: ICorrespondenceApproval[];
  signatures?: ICorrespondenceLetterSignature[];
  attachments?: IServerAttachment[];
  link_type?: string | null;
  source_document?: ICorrespondenceSourceDocument | null;
  incoming_links?: {
    incoming_id?: number | string;
    incoming?: { body?: string | null } | null;
  }[];
}

/** `data` ответа GET /internal-correspondences/:id. */
export interface ICorrespondenceDetails {
  item?: ICorrespondenceLetter;
  approval_version_summary?: IApprovalVersionSummary | null;
}
