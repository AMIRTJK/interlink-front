import type {
  CorrespondenceLinkType,
  CorrespondenceResponse,
} from "@entities/correspondence";

interface IRowUser {
  id?: number;
  full_name?: string;
  photo_url?: string | null;
  photo_path?: string | null;
}

/** Ознакомившийся: запись со вложенным пользователем либо сам пользователь. */
export interface IAcknowledgedUser extends IRowUser {
  user?: IRowUser | null;
}

/** Строка реестра: письмо и поля, которые добавляют внутренние реестры. */
export interface IRegistryRow extends CorrespondenceResponse {
  my_prefix?: string | null;
  link_type?: CorrespondenceLinkType;
  relation_label?: string | null;
  recipients?: { user?: { full_name?: string } | null }[];
  acknowledged_users?: IAcknowledgedUser[];
  assignment_list?: { status?: string | null }[];
  assignment?: { status?: string | null } | null;
}
