import dayjs from "dayjs";
import { toDay } from "../../EmployeePage/documentModel";
import { formatDate } from "../../EmployeePage/lib";
import { CURRENCY_SYMBOLS, type IEmployee } from "../../Employees/model";
import type { TRequisiteValues } from "../../Settings/organization/requisitesContext";
import type { ITemplateContext } from "./fields";

/** Список сотрудников ставит прочерк вместо пустого значения, а документу нужен пропуск. */
const NO_VALUES = new Set(["—", "Без имени"]);

const toValue = (value?: string | number | null) => {
  const text = String(value ?? "").trim();
  return NO_VALUES.has(text) ? "" : text;
};

/** «Иванов Иван Иванович» → «Иванов И. И.»; уже сокращённое имя не меняем. */
const toShortName = (fullName: string) => {
  if (fullName.includes(".")) return fullName;
  const [lastName = "", ...names] = fullName.split(/\s+/);
  return [lastName, ...names.slice(0, 2).map((name) => `${name.charAt(0).toUpperCase()}.`)].join(" ");
};

const toDocumentDate = (value: string) => {
  const day = toDay(value);
  return day ? formatDate(day) : "";
};

/** Нулевой оклад — незаполненное поле, а не условие договора. */
const toSalary = (salary: number | null) => (salary ? salary.toLocaleString("ru-RU") : "");

/** Всё, что портал знает о сотруднике и организации, в готовом для текста виде. */
export const buildTemplateContext = (
  employee: IEmployee,
  requisites: TRequisiteValues,
  today = new Date(),
): ITemplateContext => {
  const { raw } = employee;
  const fullName = toValue(employee.fullName);
  const head = toValue(requisites.head);
  const currency = toValue(employee.salaryCurrency);
  const passportNumber = toValue(raw.passport_number);
  return {
    fullName,
    shortName: toShortName(fullName),
    position: toValue(employee.position),
    department: toValue(employee.department),
    // Серия без номера документ не определяет.
    passport: passportNumber && [toValue(raw.passport_series), passportNumber].filter(Boolean).join(" "),
    inn: toValue(raw.inn),
    address: toValue(raw.address),
    hireDate: toDocumentDate(employee.hireDate),
    salary: toSalary(employee.salary),
    currency: CURRENCY_SYMBOLS[currency] ?? currency,
    supervisor: toValue(raw.supervisor?.full_name) || toValue(employee.supervisorName),
    organization: toValue(requisites.organization) || toValue(employee.organization),
    organizationInn: toValue(requisites.inn),
    organizationAddress: toValue(requisites.address),
    organizationPhone: toValue(requisites.phone),
    organizationEmail: toValue(requisites.email),
    head,
    headShort: toShortName(head),
    headPosition: toValue(requisites.headPosition),
    today: dayjs(today).format("DD.MM.YYYY"),
  };
};
