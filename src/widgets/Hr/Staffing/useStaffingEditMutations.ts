import { useCallback } from "react";
import { Modal } from "antd";
import { ApiRoutes } from "@shared/api";
import { toast, useMutationQuery } from "@shared/lib";
import type {
  IStaffingStructureApi,
  IStaffingSubOrgApi,
  IUpdatePositionDTO,
  IUpdateSubOrgDTO,
} from "@entities/hr";
import type { IStaffingPosition } from "./model";
import { withOrganization } from "./lib";

const STRUCTURE_KEYS = [ApiRoutes.GET_STAFFING_STRUCTURE];

/** PUT заменяет запись целиком: поля, которых не меняли, возвращаем как были. */
const toOrgBody = (org: IStaffingSubOrgApi): IUpdateSubOrgDTO => ({
  id: org.id,
  organization_id: org.organization_id,
  parent_id: org.parent_id,
  color: org.color,
  sort_order: org.sort_order,
  name: org.name,
  short_name: org.short_name,
  type: org.type,
  is_main: org.is_main,
  curator_user_id: org.curator_user_id,
});

interface IParams {
  structure: IStaffingStructureApi | undefined;
  selectedOrganizationId?: number;
  onOrgUpdated: () => void;
}

export const useStaffingEditMutations = ({
  structure,
  selectedOrganizationId,
  onOrgUpdated,
}: IParams) => {
  const { mutate: updateOrg, isLoading: isUpdatingOrg } =
    useMutationQuery<IUpdateSubOrgDTO>({
      url: ({ id }) =>
        withOrganization(ApiRoutes.UPDATE_SUB_ORGANIZATION.replace(":id", String(id)), selectedOrganizationId),
      method: "PUT",
      transformBody: ({ id: _id, ...body }) => body,
      messages: { success: "Организация изменена", invalidate: STRUCTURE_KEYS },
    });

  const { mutateAsync: moveOrg, isLoading: isMovingOrg } = useMutationQuery<IUpdateSubOrgDTO>({
    url: ({ id }) =>
      withOrganization(ApiRoutes.UPDATE_SUB_ORGANIZATION.replace(":id", String(id)), selectedOrganizationId),
    method: "PUT",
    transformBody: ({ id: _id, ...body }) => body,
    messages: { suppressSuccessToast: true, invalidate: STRUCTURE_KEYS },
  });

  const { mutateAsync: deleteOrg } = useMutationQuery<{ id: number }>({
    url: ({ id }) =>
        withOrganization(ApiRoutes.DELETE_SUB_ORGANIZATION.replace(":id", String(id)), selectedOrganizationId),
    method: "DELETE",
    transformBody: () => undefined,
    messages: { success: "Организация удалена", invalidate: STRUCTURE_KEYS },
  });

  const { mutate: updatePosition, isLoading: isUpdatingPosition } = useMutationQuery<IUpdatePositionDTO>({
    url: ({ id }) =>
        withOrganization(ApiRoutes.UPDATE_STAFFING_POSITION.replace(":id", String(id)), selectedOrganizationId),
    method: "PUT",
    transformBody: ({ id: _id, ...body }) => body,
    messages: { success: "Должность изменена", invalidate: STRUCTURE_KEYS },
  });

  const { mutateAsync: deletePosition } = useMutationQuery<{ id: number }>({
    url: ({ id }) =>
        withOrganization(ApiRoutes.DELETE_STAFFING_POSITION.replace(":id", String(id)), selectedOrganizationId),
    method: "DELETE",
    transformBody: () => undefined,
    messages: { success: "Должность удалена", invalidate: STRUCTURE_KEYS },
  });

  const findPosition = useCallback(
    (posId: number) =>
      structure?.departments
        .flatMap((dept) => dept.positions ?? [])
        .find((position) => position.id === posId),
    [structure],
  );

  const handleUpdateOrg = useCallback(
    (
      orgId: number,
      name: string,
      shortName: string,
      type: string,
      isMain: boolean,
      curatorId?: number | null,
      /** undefined — подчинённость не меняли. */
      parentOrgId?: number | null,
    ) => {
      const org = structure?.sub_organizations.find((o) => o.id === orgId);
      if (!org) return;
      updateOrg(
        {
          ...toOrgBody(org),
          parent_id: parentOrgId === undefined ? org.parent_id : parentOrgId,
          name,
          short_name: shortName,
          type,
          is_main: isMain,
          curator_user_id: curatorId ?? null,
        },
        { onSuccess: onOrgUpdated },
      );
    },
    [structure, updateOrg, onOrgUpdated],
  );

  /** Порядок соседних организаций: новый номер получают только сдвинутые. */
  const handleReorderOrgs = async (orgIds: number[]) => {
    if (isMovingOrg) return;
    const moved = orgIds.flatMap((id, index) => {
      const org = structure?.sub_organizations.find((item) => item.id === id);
      return org && org.sort_order !== index ? [{ ...toOrgBody(org), sort_order: index }] : [];
    });
    try {
      for (const body of moved) await moveOrg(body);
    } catch {
      // Причину уже показал тост мутации.
    }
  };

  const handleDeleteOrg = useCallback(
    (orgId: number) => deleteOrg({ id: orgId }),
    [deleteOrg],
  );

  const handleUpdatePosition = useCallback(
    (
      _orgId: number,
      _deptId: number,
      posId: number,
      updated: Partial<IStaffingPosition>,
      onSuccess?: () => void,
    ) => {
      const position = findPosition(posId);
      if (!position) return;
      const slots = updated.slots ?? position.slots;
      if (slots < position.occupied) {
        toast.error(`Ставок не может быть меньше занятых: ${position.occupied}`);
        return;
      }
      updatePosition(
        {
          id: posId,
          organization_id: position.organization_id,
          sub_organization_id: position.sub_organization_id,
          department_id: position.department_id,
          name: updated.name ?? position.name,
          slots,
          salary: updated.salary ?? position.salary,
        },
        { onSuccess },
      );
    },
    [findPosition, updatePosition],
  );

  const handleDeletePosition = useCallback(
    (_orgId: number, _deptId: number, posId: number) => {
      const position = findPosition(posId);
      if (!position) return;
      Modal.confirm({
        title: `Удалить должность «${position.name}»?`,
        content:
          position.occupied > 0
            ? `Назначено сотрудников: ${position.occupied}. Действие необратимо.`
            : "Действие необратимо.",
        okText: "Удалить",
        okButtonProps: { danger: true },
        cancelText: "Отмена",
        onOk: () => deletePosition({ id: posId }),
      });
    },
    [findPosition, deletePosition],
  );

  return {
    isSavingEdit: isUpdatingOrg || isUpdatingPosition || isMovingOrg,
    editMethods: {
      handleUpdateOrg,
      handleReorderOrgs,
      handleDeleteOrg,
      handleUpdatePosition,
      handleDeletePosition,
    },
  };
};
