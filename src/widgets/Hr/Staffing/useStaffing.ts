import { useDeferredValue, useState, useMemo, useCallback } from "react";
import { ApiRoutes } from "@shared/api";
import { pickUrlOption, useGetQuery, useUrlSearchText, useUrlState } from "@shared/lib";
import {
  ISubOrganization,
  IEmployee,
  IStaffingUserApi,
  IStaffingDepartment,
  STAFFING_VIEW_MODES,
  TStaffingViewMode,
  IAssignModalTarget,
  normalizeStaffingStructure,
  getDepartmentsWithoutPositions,
  getOrgColor,
  resolvePhotoUrl,
} from "./model";
import {
  calcStaffingTotals,
  filterStaffingOrgs,
} from "./lib";
import { useStaffingMutations } from "./useStaffingMutations";
import type { IStaffingStructureApi, TListResponse } from "@entities/hr";

const URL_DEFAULTS = { search: "", view: "list" };

export const useStaffing = () => {
  // Fetch structure
  const {
    data: structureData,
    isLoading: isStructureLoading,
    isFetching: isStructureFetching,
    refetch: refetchStructure,
    mainQuery: structureQuery,
  } = useGetQuery({
    url: ApiRoutes.GET_STAFFING_STRUCTURE,
    useToken: true,
  });

  const structure = (structureData?.data || structureData) as
    | IStaffingStructureApi
    | undefined;

  const organizations = useMemo<ISubOrganization[]>(() => {
    return normalizeStaffingStructure(structure);
  }, [structure]);

  const emptyDepartments = useMemo(
    () => getDepartmentsWithoutPositions(structure),
    [structure],
  );

  // Fetch employees list for pickers
  const { data: usersData } = useGetQuery<
    undefined,
    TListResponse<IStaffingUserApi>
  >({
    url: ApiRoutes.GET_USERS,
    useToken: true,
  });

  const employees = useMemo<IEmployee[]>(() => {
    const raw = (usersData?.data?.data ||
      usersData?.data ||
      usersData ||
      []) as IStaffingUserApi[];
    return raw.map((u) => ({
      id: u.id,
      firstName: u.first_name || "",
      lastName: u.last_name || "",
      patronymic: u.middle_name || "",
      position: u.position || "—",
      department: u.departments?.[0]?.name || "—",
      status: u.hr_status || "active",
      email: u.corporate_email || u.email || "",
      phone: u.corporate_phone || u.phone || "",
      salary: u.salary ? Number(u.salary) : 0,
      avatarColor: getOrgColor(u.id),
      avatarInitials:
        `${u.last_name?.[0] || ""}${u.first_name?.[0] || ""}`.toUpperCase() ||
        "??",
      avatarPhoto: u.photo_url || resolvePhotoUrl(u.photo_path),
      rating: u.rating || 0,
    }));
  }, [usersData]);

  // UI States
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
  const viewMode = pickUrlOption(urlState.view, STAFFING_VIEW_MODES, "list");
  const setViewMode = (view: TStaffingViewMode) => setUrlState({ view });
  const [search, setSearch] = useUrlSearchText(urlState.search, (value) =>
    setUrlState({ search: value }),
  );
  const [addOrgOpen, setAddOrgOpen] = useState(false);
  const [addDeptOrgId, setAddDeptOrgId] = useState<number | null>(null);
  const [addPositionTarget, setAddPositionTarget] = useState<{
    orgId: number;
    deptId: number;
  } | null>(null);

  const [assignTarget, setAssignTarget] = useState<IAssignModalTarget | null>(
    null,
  );

  const [editOrgTarget, setEditOrgTarget] = useState<ISubOrganization | null>(
    null,
  );
  const [editDeptTarget, setEditDeptTarget] = useState<{
    /** null — отдел без должностей: к организации он ещё не относится. */
    orgId: number | null;
    dept: IStaffingDepartment;
  } | null>(null);

  // Totals calculations
  const allTotals = useMemo(() => calcStaffingTotals(organizations), [organizations]);

  // Поиск перестраивает всю структуру — ввод не должен ждать её перерисовки.
  const deferredSearch = useDeferredValue(search);
  const filteredOrgs = useMemo(
    () => filterStaffingOrgs(organizations, deferredSearch),
    [organizations, deferredSearch],
  );

  const currentAssignedIds = useMemo(() => {
    if (!assignTarget) return [];
    const org = organizations.find((o) => o.id === assignTarget.orgId);
    const dept = org?.departments.find((d) => d.id === assignTarget.deptId);
    const pos = dept?.positions.find((p) => p.id === assignTarget.posId);
    return pos ? pos.assignedEmployees.map((ae) => ae.id) : [];
  }, [assignTarget, organizations]);

  const currentAssignSlots = useMemo(() => {
    if (!assignTarget) return 1;
    const org = organizations.find((o) => o.id === assignTarget.orgId);
    const dept = org?.departments.find((d) => d.id === assignTarget.deptId);
    const pos = dept?.positions.find((p) => p.id === assignTarget.posId);
    return pos?.slots ?? 1;
  }, [assignTarget, organizations]);

  const closeAddOrg = useCallback(() => setAddOrgOpen(false), []);
  const closeAddPosition = useCallback(() => setAddPositionTarget(null), []);
  const closeAddDept = useCallback(() => setAddDeptOrgId(null), []);
  const closeEditDept = useCallback(() => setEditDeptTarget(null), []);

  const { methods, isAssignBusy, isAddingDept, isUpdatingDept } =
    useStaffingMutations({
      structure,
      organizations,
      isStructureFetching,
      isStructureStale: structureQuery.isRefetchError,
      refetchStructure,
      onOrgAdded: closeAddOrg,
      onPositionAdded: closeAddPosition,
      onDeptAdded: closeAddDept,
      onDeptUpdated: closeEditDept,
    });

  return {
    state: {
      organizations,
      emptyDepartments,
      employees,
      isLoading: isStructureLoading,
      viewMode,
      setViewMode,
      search,
      setSearch,
      addOrgOpen,
      setAddOrgOpen,
      addDeptOrgId,
      setAddDeptOrgId,
      addPositionTarget,
      setAddPositionTarget,
      assignTarget,
      setAssignTarget,
      editOrgTarget,
      setEditOrgTarget,
      editDeptTarget,
      setEditDeptTarget,
      allTotals,
      filteredOrgs,
      currentAssignedIds,
      currentAssignSlots,
      isAssignBusy,
      isAddingDept,
      isUpdatingDept,
    },
    methods,
  };
};

export type TStaffing = ReturnType<typeof useStaffing>;
