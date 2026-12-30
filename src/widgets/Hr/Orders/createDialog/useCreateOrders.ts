import { useState } from "react";
import type { IEmployee } from "../../Employees/model";
import { useOrderMutations } from "../api";
import type { IOrderType } from "../catalog";
import type { ILocalOrder } from "../model";
import { buildOrderContent, buildOrderContext } from "../templates";
import type { TGetRequisites } from "./useOrderRequisites";

interface INewOrders {
  batchId: string;
  type: IOrderType;
  title: string;
  orderDate: string;
  basis: string;
  blankId: string | null;
  employees: IEmployee[];
}

/** Список сотрудников ставит прочерк вместо пустого значения. */
const toFact = (value: string) => (value === "—" ? "" : value);

/** Отдельный приказ каждому сотруднику; ошибку показывает тост, промис отклоняется. */
export const useCreateOrders = (loadRequisites: () => Promise<TGetRequisites>) => {
  const { createOrders } = useOrderMutations();
  const [isPending, setIsPending] = useState(false);

  const createAll = async ({
    batchId,
    type,
    title,
    orderDate,
    basis,
    blankId,
    employees,
  }: INewOrders): Promise<ILocalOrder[]> => {
    const getRequisites = await loadRequisites();
    const fields = { title: title.trim(), orderDate, basis: basis.trim() };
    return createOrders(
      batchId,
      employees.map((employee) => ({
        ...fields,
        typeId: type.id,
        typeName: type.name,
        employeeId: employee.id,
        employeeName: employee.fullName,
        position: toFact(employee.position),
        department: toFact(employee.department),
        organizationId: employee.organizationId,
        sourceId: null,
        buildContent: (number) => ({
          html: buildOrderContent(
            type,
            buildOrderContext(employee, getRequisites(employee.organizationId), fields),
            number,
          ),
          blankId,
          margins: "normal",
        }),
      })),
    );
  };

  const create = (orders: INewOrders): Promise<ILocalOrder[]> => {
    setIsPending(true);
    const result = createAll(orders);
    const stop = () => setIsPending(false);
    result.then(stop, stop);
    return result;
  };

  return { create, isPending };
};
