import { toast } from '@shared/lib';
import { ISubOrganization } from './model';

export function findStaffingPosition(
  organizations: ISubOrganization[],
  orgId: number,
  deptId: number,
  posId: number,
) {
  return organizations
    .find((o) => o.id === orgId)
    ?.departments.find((d) => d.id === deptId)
    ?.positions.find((p) => p.id === posId);
}

/** На экране элемент есть, а ручки или поля для него на бэкенде нет. */
export const showNotReady = (feature: string) => toast.info(`${feature}: в API нет`);

/** organization_id в адресе: у PUT и DELETE тела может не быть. */
export const withOrganization = (url: string, organizationId?: number) =>
  organizationId ? `${url}?organization_id=${organizationId}` : url;
