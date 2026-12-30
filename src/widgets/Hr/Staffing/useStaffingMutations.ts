import { useCallback, useRef } from "react";
import { ApiRoutes } from "@shared/api";
import { toast, useMutationQuery } from "@shared/lib";
import type {
  ICreatePositionDTO,
  ICreateSubOrgDTO,
  IStaffingDepartmentDTO,
  IStaffingStructureApi,
} from "@entities/hr";
import { IEmployee, IStaffingPosition, ISubOrganization, getOrgColor } from "./model";
import { findStaffingPosition, withOrganization } from "./lib";

// Бэкенд отдаёт organization_id в ответе структуры; пока он не пришёл, остаётся
// прежнее значение по умолчанию, чтобы не менять поведение создания.
const FALLBACK_ORGANIZATION_ID = 1;

const STRUCTURE_KEYS = [ApiRoutes.GET_STAFFING_STRUCTURE];
const DEPARTMENT_KEYS = [
  ApiRoutes.GET_STAFFING_STRUCTURE,
  ApiRoutes.GET_DEPARTMENTS,
];
// Название отдела приходит и в карточках сотрудников.
const DEPARTMENT_CHANGE_KEYS = [...DEPARTMENT_KEYS, ApiRoutes.GET_USERS];

/** Ручки создания отдают запись в конверте или без него. */
const getCreatedId = (response: unknown): number | undefined => {
  const result = response as { id?: number; data?: { id?: number } } | undefined;
  return result?.data?.id ?? result?.id;
};

interface IParams {
  structure: IStaffingStructureApi | undefined;
  /** Задан только у супер-админа. */
  selectedOrganizationId?: number;
  organizations: ISubOrganization[];
  isStructureFetching: boolean;
  /** Последнее обновление не удалось: на экране прежний состав. */
  isStructureStale: boolean;
  refetchStructure: () => void;
  onOrgAdded: (orgId?: number) => void;
  onPositionAdded: (orgId: number, deptId: number) => void;
  onDeptAdded: (deptId?: number, orgId?: number, hasParent?: boolean) => void;
  onDeptUpdated: () => void;
}

export const useStaffingMutations = ({
  structure,
  selectedOrganizationId,
  organizations,
  isStructureFetching,
  isStructureStale,
  refetchStructure,
  onOrgAdded,
  onPositionAdded,
  onDeptAdded,
  onDeptUpdated,
}: IParams) => {
  const organizationId = selectedOrganizationId ?? structure?.organization_id ?? FALLBACK_ORGANIZATION_ID;

  const { mutate: addOrg, isLoading: isAddingOrg } = useMutationQuery<ICreateSubOrgDTO>({
    url: withOrganization(ApiRoutes.CREATE_SUB_ORGANIZATION, selectedOrganizationId),
    method: "POST",
    messages: { success: "Подорганизация создана", invalidate: STRUCTURE_KEYS },
  });

  const { mutate: addPosition, isLoading: isAddingPosition } = useMutationQuery<ICreatePositionDTO>({
    url: withOrganization(ApiRoutes.CREATE_STAFFING_POSITION, selectedOrganizationId),
    method: "POST",
    messages: { success: "Позиция создана", invalidate: STRUCTURE_KEYS },
  });

  const { mutate: addDept, isLoading: isAddingDept } =
    useMutationQuery<IStaffingDepartmentDTO & { organization_id: number }>({
      url: ApiRoutes.CREATE_DEPARTMENT,
      method: "POST",
      messages: { success: "Отдел создан", invalidate: DEPARTMENT_KEYS },
    });

  const { mutate: updateDept, isLoading: isUpdatingDept } = useMutationQuery<
    IStaffingDepartmentDTO & { id: number }
  >({
    url: ({ id }) =>
      withOrganization(ApiRoutes.UPDATE_DEPARTMENT.replace(":id", String(id)), selectedOrganizationId),
    method: "PUT",
    transformBody: ({ id: _id, ...body }) => body,
    messages: { success: "Отдел изменён", invalidate: DEPARTMENT_CHANGE_KEYS },
  });

  const { mutateAsync: deleteDept } = useMutationQuery<{ id: number }>({
    url: ({ id }) =>
      withOrganization(ApiRoutes.DELETE_DEPARTMENT.replace(":id", String(id)), selectedOrganizationId),
    method: "DELETE",
    transformBody: () => undefined,
    messages: { success: "Отдел удалён", invalidate: DEPARTMENT_CHANGE_KEYS },
  });

  const { mutate: assignEmployees, isLoading: isAssigning } = useMutationQuery<{
    id: number;
    user_ids: number[];
  }>({
    url: (d) =>
      withOrganization(
        ApiRoutes.ASSIGN_POSITION_EMPLOYEES.replace(":id", String(d.id)),
        selectedOrganizationId,
      ),
    method: "PUT",
    messages: { success: "Сотрудники назначены", invalidate: STRUCTURE_KEYS },
  });

  const handleAddOrg = useCallback(
    (
      name: string,
      shortName: string,
      type: string,
      isMain: boolean,
      curatorId?: number | null,
      parentOrgId?: number | null,
    ) => {
      addOrg(
        {
          organization_id: organizationId,
          name,
          short_name: shortName,
          type,
          color: getOrgColor(organizations.length),
          is_main: isMain,
          sort_order: organizations.length,
          parent_id: parentOrgId ?? null,
          curator_user_id: curatorId || undefined,
        },
        { onSuccess: (response) => onOrgAdded(getCreatedId(response)) },
      );
    },
    [organizations.length, addOrg, organizationId, onOrgAdded],
  );

  const handleAddPosition = useCallback(
    (orgId: number, deptId: number, pos: Omit<IStaffingPosition, "id">) => {
      addPosition(
        {
          organization_id: organizationId,
          sub_organization_id: orgId,
          department_id: deptId,
          name: pos.name,
          slots: pos.slots,
          salary: pos.salary,
          sort_order: 0,
        },
        { onSuccess: () => onPositionAdded(orgId, deptId) },
      );
    },
    [addPosition, organizationId, onPositionAdded],
  );

  const handleAddDept = useCallback(
    (dept: IStaffingDepartmentDTO, orgId?: number) =>
      addDept(
        { ...dept, organization_id: organizationId },
        {
          onSuccess: (response) => onDeptAdded(getCreatedId(response), orgId, dept.parent_id !== null),
        },
      ),
    [addDept, organizationId, onDeptAdded],
  );

  const handleUpdateDept = useCallback(
    (id: number, dept: IStaffingDepartmentDTO) =>
      updateDept({ id, ...dept }, { onSuccess: onDeptUpdated }),
    [updateDept, onDeptUpdated],
  );

  const handleDeleteDept = useCallback(
    (deptId: number) => deleteDept({ id: deptId }),
    [deleteDept],
  );

  // user_ids заменяет весь состав должности, а собирается он из структуры на
  // экране. Пока она не обновилась, второе действие вернуло бы прежний состав.
  // Ref закрывает промежуток между кликом и рендером с isAssigning.
  const isAssignLocked = useRef(false);
  const isAssignBusy = isAssigning || isStructureFetching;

  const changeEmployees = useCallback(
    (
      orgId: number,
      deptId: number,
      posId: number,
      change: (ids: number[]) => number[],
    ) => {
      if (isAssignLocked.current || isAssignBusy) return;
      if (isStructureStale) {
        toast.error("Структура не обновилась. Загружаем её заново, повторите действие");
        refetchStructure();
        return;
      }
      const pos = findStaffingPosition(organizations, orgId, deptId, posId);
      if (!pos) return;
      isAssignLocked.current = true;
      assignEmployees(
        { id: posId, user_ids: change(pos.assignedEmployees.map((ae) => ae.id)) },
        {
          onSettled: () => {
            isAssignLocked.current = false;
          },
        },
      );
    },
    [organizations, assignEmployees, isAssignBusy, isStructureStale, refetchStructure],
  );

  const handleAssignEmployee = useCallback(
    (orgId: number, deptId: number, posId: number, emp: IEmployee) =>
      changeEmployees(orgId, deptId, posId, (ids) => [...ids, emp.id]),
    [changeEmployees],
  );

  const handleUnassignEmployee = useCallback(
    (orgId: number, deptId: number, posId: number, empId: number) =>
      changeEmployees(orgId, deptId, posId, (ids) =>
        ids.filter((id) => id !== empId),
      ),
    [changeEmployees],
  );

  return {
    isAssignBusy,
    isSaving: isAddingOrg || isAddingPosition || isAddingDept || isUpdatingDept,
    methods: {
      handleAddOrg,
      handleAddPosition,
      handleAddDept,
      handleUpdateDept,
      handleDeleteDept,
      handleAssignEmployee,
      handleUnassignEmployee,
    },
  };
};
