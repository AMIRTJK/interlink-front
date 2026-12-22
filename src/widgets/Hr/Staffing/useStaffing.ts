import { useDeferredValue, useState, useMemo, useCallback } from "react";
import { ApiRoutes } from "@shared/api";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import {
  ISubOrganization,
  IEmployee,
  IStaffingUserApi,
  IStaffingDepartment,
  IStaffingPosition,
  TStaffingViewMode,
  IAssignModalTarget,
  normalizeStaffingStructure,
  ORG_COLORS,
  resolvePhotoUrl,
} from "./model";
import {
  calcStaffingTotals,
  filterStaffingOrgs,
  findStaffingPosition,
} from "./lib";
import type { IStaffingStructureApi, TListResponse } from "@entities/hr";

// Бэкенд отдаёт organization_id в ответе структуры; пока он не пришёл, остаётся
// прежнее значение по умолчанию, чтобы не менять поведение создания.
const FALLBACK_ORGANIZATION_ID = 1;

export const useStaffing = () => {
  // Fetch structure
  const { data: structureData, isLoading: isStructureLoading } = useGetQuery({
    url: ApiRoutes.GET_STAFFING_STRUCTURE,
    useToken: true,
  });

  const structure = (structureData?.data || structureData) as
    | IStaffingStructureApi
    | undefined;
  const organizationId = structure?.organization_id ?? FALLBACK_ORGANIZATION_ID;

  const organizations = useMemo<ISubOrganization[]>(() => {
    return normalizeStaffingStructure(structure);
  }, [structure]);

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
      avatarColor: ORG_COLORS[u.id % ORG_COLORS.length],
      avatarInitials:
        `${u.last_name?.[0] || ""}${u.first_name?.[0] || ""}`.toUpperCase() ||
        "??",
      avatarPhoto: u.photo_url || resolvePhotoUrl(u.photo_path),
      rating: u.rating || 0,
    }));
  }, [usersData]);

  // Mutations
  const addOrgM = useMutationQuery({
    url: ApiRoutes.CREATE_SUB_ORGANIZATION,
    method: "POST",
    messages: {
      success: "Подорганизация создана",
      invalidate: [ApiRoutes.GET_STAFFING_STRUCTURE],
    },
  });

  const addPositionM = useMutationQuery({
    url: ApiRoutes.CREATE_STAFFING_POSITION,
    method: "POST",
    messages: {
      success: "Позиция создана",
      invalidate: [ApiRoutes.GET_STAFFING_STRUCTURE],
    },
  });

  const assignEmployeesM = useMutationQuery({
    url: (d: { id: number; user_ids: number[] }) =>
      ApiRoutes.ASSIGN_POSITION_EMPLOYEES.replace(":id", String(d.id)),
    method: "PUT",
    messages: {
      success: "Сотрудники назначены",
      invalidate: [ApiRoutes.GET_STAFFING_STRUCTURE],
    },
  });

  // UI States
  const [viewMode, setViewMode] = useState<TStaffingViewMode>("list");
  const [search, setSearch] = useState("");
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
    orgId: number;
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

  // Operations
  const handleAddOrg = useCallback(
    (
      name: string,
      shortName: string,
      type: string,
      isMain: boolean,
      curatorName: string,
      curatorId?: number | null,
    ) => {
      addOrgM.mutate(
        {
          organization_id: organizationId,
          name,
          short_name: shortName,
          type,
          color: ORG_COLORS[organizations.length % ORG_COLORS.length],
          is_main: isMain,
          sort_order: organizations.length,
          curator_user_id: curatorId || undefined,
        },
        {
          onSuccess: () => setAddOrgOpen(false),
        },
      );
    },
    [organizations.length, addOrgM, organizationId],
  );

  const handleAddPosition = useCallback(
    (orgId: number, deptId: number, pos: Omit<IStaffingPosition, "id">) => {
      addPositionM.mutate(
        {
          organization_id: organizationId,
          sub_organization_id: orgId,
          department_id: deptId,
          name: pos.name,
          slots: pos.slots,
          salary: pos.salary,
          sort_order: 0,
        },
        {
          onSuccess: () => setAddPositionTarget(null),
        },
      );
    },
    [addPositionM, organizationId],
  );

  const handleAssignEmployee = useCallback(
    (orgId: number, deptId: number, posId: number, emp: IEmployee) => {
      const newUserIds = [...currentAssignedIds, emp.id];
      assignEmployeesM.mutate({
        id: posId,
        user_ids: newUserIds,
      });
    },
    [currentAssignedIds, assignEmployeesM],
  );

  const handleUnassignEmployee = useCallback(
    (orgId: number, deptId: number, posId: number, empId: number) => {
      // user_ids заменяет весь состав должности. Снимают и из списка, где окно
      // назначения закрыто, поэтому состав берём из структуры, а не из него.
      const pos = findStaffingPosition(organizations, orgId, deptId, posId);
      if (!pos) return;
      assignEmployeesM.mutate({
        id: posId,
        user_ids: pos.assignedEmployees
          .map((ae) => ae.id)
          .filter((id) => id !== empId),
      });
    },
    [organizations, assignEmployeesM],
  );

  return {
    state: {
      organizations,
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
    },
    methods: {
      handleAddOrg,
      handleAddPosition,
      handleAssignEmployee,
      handleUnassignEmployee,
    },
  };
};

export type TStaffing = ReturnType<typeof useStaffing>;
