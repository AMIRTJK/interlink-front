import { getUnitSheetId } from "../lib";
import type { ITimesheet } from "../model";
import { useStructure } from "./useStructure";
import type { TTimesheetData } from "./useTimesheetData";

/** Подразделения штатного расписания, у которых в этом месяце ещё нет своего табеля. */
export const useUnitOptions = (
  sheets: readonly ITimesheet[],
  organization: TTimesheetData["organization"],
) => {
  const { departments, organizations, isLoading, isError } = useStructure(organization);
  const taken = new Set(sheets.map((sheet) => sheet.id));

  return {
    options: [
      ...organizations
        .filter((org) => !org.is_main)
        .map(({ id, name }) => ({ value: `org-${id}`, label: name })),
      ...departments.map(({ id, name }) => ({ value: getUnitSheetId(id), label: name })),
    ].filter(({ value }) => !taken.has(value)),
    isLoading,
    isError,
  };
};
