import { toRequisiteValues } from "../../../Settings/organization/lib";
import { EMPTY_HEAD, type IOrganizationSettings } from "../../../Settings/organization/model";
import { useOrganization } from "../../../Settings/organization/useOrganizations";

/**
 * Реквизиты для бланка: организация сотрудника, а если её нет — выбранная в
 * настройках HR. `organizationId === undefined` — сотрудник ещё загружается.
 */
export const useDocumentRequisites = (
  organizationId: number | null | undefined,
  { selectedId, heads }: IOrganizationSettings,
) => {
  const id = organizationId === undefined ? null : (organizationId ?? selectedId);
  const { data } = useOrganization(id);
  const head = (id !== null && heads[id]) || EMPTY_HEAD;
  return { requisites: toRequisiteValues(data, head), isLoaded: Boolean(data) };
};
