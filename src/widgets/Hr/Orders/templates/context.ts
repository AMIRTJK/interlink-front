import { buildTemplateContext } from "../../Documents/templates";
import { toDay } from "../../EmployeePage/documentModel";
import { formatDate } from "../../EmployeePage/lib";
import type { IEmployee } from "../../Employees/model";
import type { TRequisiteValues } from "../../Settings/organization/requisitesContext";
import type { IOrderContext } from "./fields";

interface IOrderFields {
  title: string;
  /** `YYYY-MM-DD`, как хранит приказ, или уже готовая ДД.ММ.ГГГГ. */
  orderDate: string;
  basis: string;
}

export const buildOrderContext = (
  employee: IEmployee,
  requisites: TRequisiteValues,
  { title, orderDate, basis }: IOrderFields,
): IOrderContext => {
  const day = toDay(orderDate);
  return {
    ...buildTemplateContext(employee, requisites),
    title: title.trim(),
    orderDate: day ? formatDate(day) : "",
    basis: basis.trim(),
  };
};
