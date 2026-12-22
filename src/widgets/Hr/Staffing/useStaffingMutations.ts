import { useCallback, useRef } from "react";
import { Modal } from "antd";
import { ApiRoutes } from "@shared/api";
import { toast, useMutationQuery } from "@shared/lib";
import type {
  CreateDepartmentDTO,
  ICreatePositionDTO,
  ICreateSubOrgDTO,
  IStaffingStructureApi,
} from "@entities/hr";
import { IEmployee, IStaffingPosition, ISubOrganization, getOrgColor } from "./model";
import { findStaffingPosition } from "./lib";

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

interface IParams {
  structure: IStaffingStructureApi | undefined;
  organizations: ISubOrganization[];
  isStructureFetching: boolean;
  /** Последнее обновление не удалось: на экране прежний состав. */
  isStructureStale: boolean;
  refetchStructure: () => void;
  onOrgAdded: () => void;
  onPositionAdded: () => void;
  onDeptAdded: () => void;
  onDeptUpdated: () => void;
}

export const useStaffingMutations = ({
  structure,
  organizations,
  isStructureFetching,
  isStructureStale,
  refetchStructure,
  onOrgAdded,
  onPositionAdded,
  onDeptAdded,
  onDeptUpdated,
}: IParams) => {
  const organizationId = structure?.organization_id ?? FALLBACK_ORGANIZATION_ID;

  const { mutate: addOrg } = useMutationQuery<ICreateSubOrgDTO>({
    url: ApiRoutes.CREATE_SUB_ORGANIZATION,
    method: "POST",
    messages: { success: "Подорганизация создана", invalidate: STRUCTURE_KEYS },
  });

  const { mutate: addPosition } = useMutationQuery<ICreatePositionDTO>({
    url: ApiRoutes.CREATE_STAFFING_POSITION,
    method: "POST",
    messages: { success: "Позиция создана", invalidate: STRUCTURE_KEYS },
  });

  const { mutate: addDept, isLoading: isAddingDept } =
    useMutationQuery<CreateDepartmentDTO>({
      url: ApiRoutes.CREATE_DEPARTMENT,
      method: "POST",
      messages: { success: "Отдел создан", invalidate: DEPARTMENT_KEYS },
    });

  const { mutate: updateDept, isLoading: isUpdatingDept } = useMutationQuery<
    CreateDepartmentDTO & { id: number }
  >({
    url: ({ id }) => ApiRoutes.UPDATE_DEPARTMENT.replace(":id", String(id)),
    method: "PUT",
    transformBody: ({ name, code }) => ({ name, code }),
    messages: { success: "Отдел изменён", invalidate: DEPARTMENT_CHANGE_KEYS },
  });

  const { mutateAsync: deleteDept } = useMutationQuery<{ id: number }>({
    url: ({ id }) => ApiRoutes.DELETE_DEPARTMENT.replace(":id", String(id)),
    method: "DELETE",
    transformBody: () => undefined,
    messages: { success: "Отдел удалён", invalidate: DEPARTMENT_CHANGE_KEYS },
  });

  const { mutate: assignEmployees, isLoading: isAssigning } = useMutationQuery<{
    id: number;
    user_ids: number[];
  }>({
    url: (d) => ApiRoutes.ASSIGN_POSITION_EMPLOYEES.replace(":id", String(d.id)),
    method: "PUT",
    messages: { success: "Сотрудники назначены", invalidate: STRUCTURE_KEYS },
  });

  const handleAddOrg = useCallback(
    (
      name: string,
      shortName: string,
      type: string,
      isMain: boolean,
      _curatorName: string,
      curatorId?: number | null,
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
          curator_user_id: curatorId || undefined,
        },
        { onSuccess: onOrgAdded },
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
        { onSuccess: onPositionAdded },
      );
    },
    [addPosition, organizationId, onPositionAdded],
  );

  const handleAddDept = useCallback(
    (name: string, code: string) =>
      addDept({ name, code }, { onSuccess: onDeptAdded }),
    [addDept, onDeptAdded],
  );

  const handleUpdateDept = useCallback(
    (id: number, name: string, code: string) =>
      updateDept({ id, name, code }, { onSuccess: onDeptUpdated }),
    [updateDept, onDeptUpdated],
  );

  const handleDeleteDept = useCallback(
    (deptId: number) => {
      // Отдел общий для организаций, а на экране он урезан до одной из них и до
      // поиска, поэтому должности считаем по исходной структуре.
      const dept = structure?.departments.find((d) => d.id === deptId);
      if (!dept) return;
      const positionsCount = dept.positions?.length ?? 0;
      Modal.confirm({
        title: `Удалить отдел «${dept.name}»?`,
        content:
          positionsCount > 0
            ? `Отдел будет удалён целиком, во всех организациях. Должностей в нём: ${positionsCount}. Действие необратимо.`
            : "Действие необратимо.",
        okText: "Удалить",
        okButtonProps: { danger: true },
        cancelText: "Отмена",
        onOk: () => deleteDept({ id: deptId }),
      });
    },
    [structure, deleteDept],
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
    isAddingDept,
    isUpdatingDept,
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
