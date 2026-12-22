import type { ILetterTypeSource } from "@entities/correspondence";
import type { IRejection } from "../model";
import type { IStructureCountable } from "./structure/types";

/** Получатель письма: пользователь либо просто строка с именем. */
export interface ILetterRecipient {
  user?: { id: number; full_name: string };
  recipient_name?: string;
  type: string;
}

/**
 * Пользователь, совершивший действие над письмом (ответил / переслал /
 * ознакомился). Дата приходит в action_at (ответ/пересылка) либо в
 * acknowledged_at (ознакомление).
 */
export interface ILetterActionUser {
  id?: string | number;
  user_id?: string | number;
  action_at?: string;
  acknowledged_at?: string;
  user?: {
    id?: string | number;
    full_name?: string;
    position?: string;
  };
}

interface ILetterAssignment {
  status?: string | null;
}

interface ILetterMyStatus {
  key?: string | null;
  primary?: string | null;
  status?: string | null;
}

/**
 * Письмо из ответа реестра. Состав полей у внешних, внутренних и отклонённых
 * писем разный, поэтому обязательны только те, что приходят всегда.
 */
export interface IRegistryLetter extends ILetterTypeSource, IStructureCountable {
  id: number;
  created_at: string;
  sent_at?: string | null;
  kind?: string;
  subject?: string;
  reg_number?: string | null;
  outgoing_number?: string | null;
  my_prefix?: string | null;
  relation_type?: string | null;

  sender_name?: string | null;
  recipient_name?: string;
  creator?: { full_name?: string } | null;
  recipients?: ILetterRecipient[];
  replied_users?: ILetterActionUser[];
  forwarded_users?: ILetterActionUser[];
  acknowledged_users?: ILetterActionUser[];

  is_pinned?: boolean;
  is_unread?: boolean;

  status?: string;
  letter_status?: string | null;
  status_code?: string | null;
  my_status?: string | ILetterMyStatus | null;
  my_status_code?: string | null;
  user_status?: string | null;

  assignments?: ILetterAssignment[];
  assignment_list?: ILetterAssignment[];
  assignment?: ILetterAssignment | null;
  current_user_context?: {
    statuses?: {
      issued_assignment?: string | null;
      assignment?: string | null;
    } | null;
  } | null;

  rejection?: IRejection | null;
  rejections?: IRejection[];
  rejections_count?: number;
}
