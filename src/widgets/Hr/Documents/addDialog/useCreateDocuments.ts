import { useState } from "react";
import type { IEmployee } from "../../Employees/model";
import { toRequisiteValues } from "../../Settings/organization/lib";
import { EMPTY_HEAD, type IOrganization } from "../../Settings/organization/model";
import { useOrganization } from "../../Settings/organization/useOrganizations";
import { useHrSettingsStorage } from "../../Settings/storage";
import { useDocumentMutations } from "../api";
import type { IDocumentType } from "../catalog";
import type { ILocalDocument } from "../model";
import { buildContent, buildTemplateContext } from "../templates";

/** Дольше реквизиты не ждём: без сети запрос висел бы, а документ можно создать и без них. */
const REQUISITES_TIMEOUT_MS = 4000;

const waitTimeout = () =>
  new Promise<undefined>((resolve) => {
    setTimeout(() => resolve(undefined), REQUISITES_TIMEOUT_MS);
  });

/** Создаёт документы сотрудника с готовым текстом; ошибку показывает тост, промис отклоняется. */
export const useCreateDocuments = (employee: IEmployee) => {
  const { organizationId } = employee;
  const { blanks, rules, organization: organizationSettings } = useHrSettingsStorage();
  const { createDocuments } = useDocumentMutations();
  const { data, isFetching, isError, refetch } = useOrganization(organizationId);
  const [isPending, setIsPending] = useState(false);

  const isRequisitesPending = isFetching && data === undefined;
  const head = (organizationId !== null && organizationSettings.heads[organizationId]) || EMPTY_HEAD;
  const buildContext = (organization: IOrganization | null | undefined) =>
    buildTemplateContext(employee, toRequisiteValues(organization, head));

  const loadOrganization = async () => {
    if (!isRequisitesPending) return data;
    // Запрос уже идёт: `refetch` присоединяется к нему, а не шлёт второй.
    return Promise.race([refetch().then((result) => result.data), waitTimeout()]);
  };

  const createAll = async (types: IDocumentType[]): Promise<ILocalDocument[]> => {
    const context = buildContext(await loadOrganization());
    const blankId = blanks.find(({ kind, isActive }) => kind === "letterhead" && isActive)?.id ?? null;
    return createDocuments(
      types.map(({ id, name, format }) => ({
        employeeId: employee.id,
        typeId: id,
        title: name,
        format,
        buildContent: (number) => ({ ...buildContent(id, context, number, name), blankId }),
      })),
      rules.documentFormat,
    );
  };

  const create = (types: IDocumentType[]): Promise<ILocalDocument[]> => {
    setIsPending(true);
    const result = createAll(types);
    const stop = () => setIsPending(false);
    result.then(stop, stop);
    return result;
  };

  return {
    create,
    isPending,
    /** Что подставится в тексты: по нему окно показывает недостающие сведения. */
    context: buildContext(data),
    isRequisitesPending,
    isRequisitesError: isError && !data,
  };
};
