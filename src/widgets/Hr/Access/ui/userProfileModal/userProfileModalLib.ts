import type { IAccessUser } from "../../model";
import { ACCESS_STATUS_META } from "../../model";
import { formatJoinedDate } from "../../lib";

interface INamedItem {
  name?: string;
}

interface IRawUserDetailFields {
  status?: string;
  full_name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  departments?: INamedItem[];
  department?: INamedItem;
  organization?: INamedItem;
  position?: string;
  created_at?: string;
}

export interface IRawUserDetail extends IRawUserDetailFields {
  data?: IRawUserDetailFields;
}

export const samePermList = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
};

export function resolveUserDetails(
  detailData: IRawUserDetail | undefined,
  user: IAccessUser,
) {
  const rawDetail = detailData?.data || detailData;
  const currentStatus = rawDetail?.status || user.status;
  const statusMeta = ACCESS_STATUS_META[currentStatus] || ACCESS_STATUS_META.active;
  const currentFullName = rawDetail?.full_name || rawDetail?.fullName || user.fullName;
  const currentEmail = rawDetail?.email || rawDetail?.phone || user.email;
  const currentDepartment =
    rawDetail?.departments?.[0]?.name ||
    rawDetail?.department?.name ||
    rawDetail?.organization?.name ||
    user.department;
  const currentPosition = rawDetail?.position || user.raw?.position || "Сотрудник";
  const currentJoinedAt = rawDetail?.created_at || user.raw?.created_at;
  const formattedJoinedAt = currentJoinedAt
    ? formatJoinedDate(currentJoinedAt)
    : user.joinedAt;

  return {
    currentStatus,
    statusMeta,
    currentFullName,
    currentEmail,
    currentDepartment,
    currentPosition,
    formattedJoinedAt,
  };
}
