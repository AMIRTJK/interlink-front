import dayjs from "dayjs";
import { getExpiryWarning, toDay } from "../../EmployeePage/documentModel";
import { ARCHIVED_STATUS, type IEmployee } from "../../Employees/model";
import { countByStatus } from "../lib";
import type { IDocumentItem } from "../model";
import {
  type IFoundRow,
  type IRegistryRow,
  type ISelectedRow,
  PREVIEW_SIZE,
  type TDeadline,
  type TRegistryFilter,
} from "./model";

const getDeadline = ({ status, expiresAt }: IDocumentItem): TDeadline | null => {
  // Аннулированный документ недействителен: его срок уже никого не касается.
  if (status === "cancelled" || !getExpiryWarning(expiresAt)) return null;
  return toDay(expiresAt) < dayjs().format("YYYY-MM-DD") ? "expired" : "expiring";
};

/** «24.12.2026» Date.parse не понимает, поэтому второй попыткой берём только день. */
const toTime = (value: string) => Date.parse(value) || Date.parse(toDay(value)) || 0;

const findLastUpdate = (documents: IDocumentItem[]) => {
  let latest = { time: 0, value: "" };
  for (const { updatedAt } of documents) {
    const time = toTime(updatedAt);
    if (time > latest.time) latest = { time, value: updatedAt };
  }
  return latest.value;
};

const compareEmployees = (a: IEmployee, b: IEmployee) =>
  Number(a.status === ARCHIVED_STATUS) - Number(b.status === ARCHIVED_STATUS) ||
  a.fullName.localeCompare(b.fullName, "ru") ||
  a.id - b.id;

/** Работающие по алфавиту, за ними архивные. */
export const buildRows = (employees: IEmployee[], documents: IDocumentItem[]): IRegistryRow[] => {
  const byEmployee = new Map<number, IDocumentItem[]>();
  for (const document of documents) {
    const own = byEmployee.get(document.employeeId);
    if (own) own.push(document);
    else byEmployee.set(document.employeeId, [document]);
  }

  return [...employees].sort(compareEmployees).map((employee) => {
    const own = byEmployee.get(employee.id) ?? [];
    const deadlines = own.map(getDeadline);
    return {
      employee,
      documents: own,
      statusCounts: {
        signed: countByStatus(own, "signed"),
        on_signing: countByStatus(own, "on_signing"),
        draft: countByStatus(own, "draft"),
        cancelled: countByStatus(own, "cancelled"),
      },
      deadlineCounts: {
        expired: deadlines.filter((deadline) => deadline === "expired").length,
        expiring: deadlines.filter((deadline) => deadline === "expiring").length,
      },
      updatedAt: findLastUpdate(own),
    };
  });
};

const toSearchText = (parts: string[]) => parts.join("\n").toLowerCase().replace(/ё/g, "е");

/**
 * Поиск по словам: «Иванова договор» находит Иванову, у которой есть договор.
 * Слова, которых нет в сведениях о сотруднике, должны найтись в одном документе.
 */
export const searchRows = (rows: IRegistryRow[], search: string): IFoundRow[] => {
  const words = toSearchText([search]).split(/\s+/).filter(Boolean);

  return rows.flatMap((row): IFoundRow[] => {
    const { fullName, position, department } = row.employee;
    const employeeText = toSearchText([fullName, position, department]);
    const documentWords = words.filter((word) => !employeeText.includes(word));
    if (documentWords.length === 0) return [{ ...row, matched: null }];

    const matched = row.documents.filter(({ title, typeName, number }) => {
      const text = toSearchText([title, typeName, number]);
      return documentWords.every((word) => text.includes(word));
    });
    return matched.length > 0 ? [{ ...row, matched }] : [];
  });
};

/** Подходящие документы сотрудника; `null` — сотрудник под фильтр не подходит. */
const pickDocuments = (
  { documents, matched }: IFoundRow,
  filter: TRegistryFilter,
): IDocumentItem[] | null => {
  const found = matched ?? documents;
  if (filter === "all") return found;
  if (filter === "none") return documents.length === 0 ? [] : null;
  if (filter === "has") return documents.length > 0 ? found : null;

  const suitable = found.filter((document) =>
    filter === "deadline" ? getDeadline(document) !== null : document.status === filter,
  );
  return suitable.length > 0 ? suitable : null;
};

export const filterRows = (rows: IFoundRow[], filter: TRegistryFilter): ISelectedRow[] =>
  rows.flatMap((row): ISelectedRow[] => {
    const documents = pickDocuments(row, filter);
    return documents ? [{ ...row, preview: documents.slice(0, PREVIEW_SIZE) }] : [];
  });

export const countRows = (rows: IFoundRow[], filter: TRegistryFilter) =>
  rows.filter((row) => pickDocuments(row, filter) !== null).length;

const PLURAL_RULES = new Intl.PluralRules("ru");

/** «1 сотрудник», «2 сотрудника», «5 сотрудников». */
export const formatEmployeesCount = (count: number) => {
  const words: Partial<Record<Intl.LDMLPluralRule, string>> = {
    one: "сотрудник",
    few: "сотрудника",
  };
  return `${count} ${words[PLURAL_RULES.select(count)] ?? "сотрудников"}`;
};

/** «3 из 21 сотрудника», «3 из 10 сотрудников». */
export const formatEmployeesPart = (count: number, total: number) =>
  `${count} из ${total} ${PLURAL_RULES.select(total) === "one" ? "сотрудника" : "сотрудников"}`;
