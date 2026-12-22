/** Версия документа, как её отдаёт GET /internal-correspondences/:id/versions. */
export interface IServerDocumentVersion {
  id: number | string;
  parent_id?: number | string | null;
  version?: number | string | null;
  body?: string | null;
  created_at: string;
  author?: {
    id: number | string;
    full_name?: string | null;
    position?: string | null;
  } | null;
  is_selected?: boolean;
  is_current_signed?: boolean;
  signature_state?: string | null;
  signature_signed_at?: string | null;
  signature_revoked_at?: string | null;
}
