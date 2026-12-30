import { useDeferredValue, useState, useMemo, useCallback } from "react";
import { ApiRoutes } from "@shared/api";
import { pickUrlOption, useGetQuery, useUrlSearchText, useUrlState } from "@shared/lib";
import {
  ISubOrganization,
  IEmployee,
  IStaffingUserApi,
  STAFFING_VIEW_MODES,
  TStaffingViewMode,
  IAssignModalTarget,
  normalizeStaffingStructure,
  getDepartmentsWithoutPositions,
  getOrgColor,
  resolvePhotoUrl,
} from "./model";
import { useStaffingMutations } from "./useStaffingMutations";
import { useStaffingEditMutations } from "./useStaffingEditMutations";
import { useHrOrganization } from "./useHrOrganization";
import { getDeptUnitId, getOrgUnitId, type TUnitDialog } from "./ui/structure/form/model";
import type { IStaffingStructureApi, TListResponse } from "@entities/hr";

const STAFFING_USERS_PARAMS = { with_departments: 1, per_page: 1000 };
const URL_DEFAULTS = { search: "", view: "chart", unit: "", kind: "" };

export const useStaffing = () => {
  const organization = useHrOrganization();

  // Fetch structure
  const {
    data: structureData,
    isLoading: isStructureLoading,
    isFetching: isStructureFetching,
    refetch: refetchStructure,
    mainQuery: structureQuery,
  } = useGetQuery({
    url: organization.isReady ? ApiRoutes.GET_STAFFING_STRUCTURE : undefined,
    params: organization.organizationId
      ? { organization_id: organization.organizationId }
      : undefined,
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
    typeof STAFFING_USERS_PARAMS,
    TListResponse<IStaffingUserApi>
  >({
    url: ApiRoutes.GET_USERS,
    params: STAFFING_USERS_PARAMS,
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
  const viewMode = pickUrlOption(urlState.view, STAFFING_VIEW_MODES, "chart");
  const setViewMode = (view: TStaffingViewMode) => setUrlState({ view });
  const [search, setSearch] = useUrlSearchText(urlState.search, (value) =>
    setUrlState({ search: value }),
  );
  const [dialog, setDialog] = useState<TUnitDialog | null>(null);
  const selectUnit = (unit: string) => setUrlState({ unit });
  const setKind = (kind: string) => setUrlState({ kind });

  const [assignTarget, setAssignTarget] = useState<IAssignModalTarget | null>(
    null,
  );

  // Поиск перестраивает всю структуру — ввод не должен ждать её перерисовки.
  const deferredSearch = useDeferredValue(search);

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

  const closeDialog = useCallback(() => setDialog(null), []);
  const handleOrgAdded = (orgId?: number) => {
    setDialog(null);
    if (orgId) selectUnit(getOrgUnitId(orgId));
  };
  const handlePositionAdded = (orgId: number, deptId: number) => {
    setDialog(null);
    selectUnit(getDeptUnitId(deptId, orgId));
  };
  // Без должностей отдел попадает в организацию только вслед за родительским,
  // поэтому самостоятельному отделу сразу предлагаем первую должность.
  const handleDeptAdded = (deptId?: number, orgId?: number, hasParent?: boolean) => {
    if (!deptId || hasParent || !orgId) {
      setDialog(null);
      if (deptId) selectUnit(getDeptUnitId(deptId, orgId));
      return;
    }
    setDialog({ mode: "newPosition", unitId: getDeptUnitId(deptId), orgId });
  };

  const { methods, isAssignBusy, isSaving } =
    useStaffingMutations({
      structure,
      selectedOrganizationId: organization.organizationId,
      organizations,
      isStructureFetching,
      isStructureStale: structureQuery.isRefetchError,
      refetchStructure,
      onOrgAdded: handleOrgAdded,
      onPositionAdded: handlePositionAdded,
      onDeptAdded: handleDeptAdded,
      onDeptUpdated: closeDialog,
    });

  const { editMethods, isSavingEdit } = useStaffingEditMutations({
    structure,
    selectedOrganizationId: organization.organizationId,
    onOrgUpdated: closeDialog,
  });

  return {
    state: {
      structure,
      organizations,
      emptyDepartments,
      employees,
      isLoading: organization.isReady ? isStructureLoading : organization.isUserLoading,
      isError: structureQuery.isError && !structure,
      refetch: refetchStructure,
      organization,
      viewMode,
      setViewMode,
      search,
      setSearch,
      deferredSearch,
      selectedId: urlState.unit,
      selectUnit,
      kind: urlState.kind,
      setKind,
      dialog,
      setDialog,
      assignTarget,
      setAssignTarget,
      currentAssignedIds,
      currentAssignSlots,
      isAssignBusy,
      isSaving: isSaving || isSavingEdit,
    },
    methods: { ...methods, ...editMethods },
  };
};

export type TStaffing = ReturnType<typeof useStaffing>;
