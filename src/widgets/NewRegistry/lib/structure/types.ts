import type { IRelatedDocumentLink } from "@entities/correspondence";
import type { IRegistryLetter } from "../letter";

export type LetterDirection = "incoming" | "outgoing";

export interface IStructureDocument {
  id: number;
  role: string;
  channel: string;
  kind: string;
  status: string;
  subject: string;
  reg_number: string | null;
  tracking_number: string | null;
  created_at: string;
  sent_at: string | null;
  creator: {
    id: number;
    first_name?: string;
    last_name?: string;
    middle_name?: string | null;
    full_name: string;
    phone?: string;
  } | null;
}

export interface IStructureLifecycle {
  status: string;
  created_at: string;
  sent_at: string | null;
  current_version_id: number | null;
  selected_version_id: number | null;
}

export interface ITimelineActor {
  id: number;
  first_name?: string;
  last_name?: string;
  middle_name?: string | null;
  full_name: string;
  phone?: string;
}

/** Участник этапа: бэкенд присылает объект, а у части событий — просто имя. */
type TTimelinePerson =
  | { full_name?: string; user?: { full_name?: string } | null }
  | string
  | null;

/** Подробности этапа; набор полей зависит от типа события. */
export interface ITimelineEventData {
  approver?: TTimelinePerson;
  signer?: TTimelinePerson;
  visor?: TTimelinePerson;
  target_user?: TTimelinePerson;
  invited_user?: TTimelinePerson;
  user?: TTimelinePerson;
  recipient?: TTimelinePerson;
  target_name?: string;
  user_name?: string;
  user_full_name?: string;
  invited_user_name?: string;
  visor_name?: string;
  recipient_name?: string;
  full_name?: string;
  name?: string;
  version?: string | number | null;
  version_number?: string | number | null;
  version_id?: number;
  status?: string;
  decline_reason?: string | null;
  reason?: string | null;
  note?: string | null;
  text?: string | null;
}

export interface ITimelineEvent {
  type: string;
  action: string;
  performed_at: string;
  actor: ITimelineActor | null;
  document_id: number;
  version_id?: number;
  approval_id?: number;
  signature_id?: number;
  resolution_id?: number;
  assignment_id?: number;
  data?: ITimelineEventData;
}

// Количество этапов структуры письма. Реестры внутренней корреспонденции
// (inbox/sent/drafts/trash/to-approve/to-sign/processed) отдают его в каждом
// письме как structure_count — оно равно длине timeline из /structure,
// поэтому для показа счётчика отдельный запрос не нужен.
export interface IStructureCountable {
  structure_count?: number;
  events_count?: number;
  timeline_count?: number;
  history_count?: number;
}

export interface IInternalStructureResponse {
  document: IStructureDocument;
  lifecycle: IStructureLifecycle;
  timeline: ITimelineEvent[];
  related_documents: IRelatedDocumentLink[];
}

// Поля письма из реестра, которые нужны блоку структуры.
export interface IStructureLetterRef {
  id: number;
  kind?: string;
  subject?: string;
  reg_number?: string | null;
  created_at?: string | null;
  sent_at?: string | null;
}

export interface IGroupedStructureLetters {
  label: string;
  items: IRegistryLetter[];
}
