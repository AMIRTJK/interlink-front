import { Select } from "antd";
import type { TTimesheetData } from "../../api/useTimesheetData";

/** Организацию выбирает только супер-админ: остальным её подставляет сервер. */
export const OrganizationSelect = ({
  organization,
}: {
  organization: TTimesheetData["organization"];
}) =>
  organization.isSuperAdmin ? (
    <Select
      showSearch
      optionFilterProp="label"
      className="h-9! w-56 max-w-full"
      aria-label="Организация"
      placeholder="Выберите организацию"
      value={organization.organizationId}
      options={organization.options}
      onChange={organization.setOrganizationId}
    />
  ) : null;
