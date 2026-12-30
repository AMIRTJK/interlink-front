import type { IStaffingDeptApi, IStaffingStructureApi, IStaffingSubOrgApi } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery, type IApiResponse } from "@shared/lib";
import type { TTimesheetData } from "./useTimesheetData";

const NO_DEPARTMENTS: IStaffingDeptApi[] = [];
const NO_ORGANIZATIONS: IStaffingSubOrgApi[] = [];

/** Структура из штатного расписания: ключ тот же, поэтому экраны делят кэш. */
export const useStructure = ({ organizationId, isReady }: TTimesheetData["organization"]) => {
  const { data, isLoading, isError } = useGetQuery<
    { organization_id: number },
    IApiResponse<IStaffingStructureApi>
  >({
    url: isReady ? ApiRoutes.GET_STAFFING_STRUCTURE : undefined,
    params: organizationId ? { organization_id: organizationId } : undefined,
    useToken: true,
  });

  return {
    departments: data?.data?.departments ?? NO_DEPARTMENTS,
    organizations: data?.data?.sub_organizations ?? NO_ORGANIZATIONS,
    isLoading,
    isError: isError && !data,
  };
};
