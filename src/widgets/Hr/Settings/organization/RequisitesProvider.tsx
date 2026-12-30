import type { ReactNode } from "react";
import { toRequisiteValues } from "./lib";
import { EMPTY_HEAD, type IOrganizationSettings } from "./model";
import { RequisitesContext } from "./requisitesContext";
import { useOrganization } from "./useOrganizations";

interface IProps {
  settings: IOrganizationSettings;
  children: ReactNode;
}

/** Без сети или выбранной организации лист показывает названия реквизитов в скобках. */
export const RequisitesProvider = ({ settings: { selectedId, heads }, children }: IProps) => {
  const { data: organization } = useOrganization(selectedId);
  const head = (selectedId !== null && heads[selectedId]) || EMPTY_HEAD;
  return (
    <RequisitesContext value={toRequisiteValues(organization, head)}>{children}</RequisitesContext>
  );
};
