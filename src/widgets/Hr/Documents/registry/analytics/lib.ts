import type { TDocumentStatus } from "../../model";
import type { IRegistryRow } from "../model";

export interface IDepartmentStat {
  key: string;
  label: string;
  count: number;
}

const NO_DEPARTMENT = "Без подразделения";

const sumStatus = (rows: IRegistryRow[], status: TDocumentStatus) =>
  rows.reduce((sum, { statusCounts }) => sum + statusCounts[status], 0);

const getDepartments = (rows: IRegistryRow[]): IDepartmentStat[] => {
  const stats = new Map<string, IDepartmentStat & { organization: string }>();
  for (const { employee, documents } of rows) {
    const { departmentId, department, organization } = employee;
    const key = String(departmentId ?? "none");
    const count = (stats.get(key)?.count ?? 0) + documents.length;
    const label = departmentId === null ? NO_DEPARTMENT : department;
    stats.set(key, { key, label, organization, count });
  }

  const list = [...stats.values()];
  return list
    .map(({ key, label, organization, count }) => {
      // «Отдел кадров» бывает в нескольких организациях: тогда называем и её.
      const isRepeated = list.some((other) => other.key !== key && other.label === label);
      return { key, count, label: isRepeated ? `${label} · ${organization}` : label };
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "ru"));
};

/** Сводка по делам сотрудников, оставшихся после поиска и фильтра. */
export const getSummary = (rows: IRegistryRow[]) => {
  const documentsCount = rows.reduce((sum, { documents }) => sum + documents.length, 0);
  const withDocuments = rows.filter(({ documents }) => documents.length > 0).length;
  const statuses: Record<TDocumentStatus, number> = {
    signed: sumStatus(rows, "signed"),
    on_signing: sumStatus(rows, "on_signing"),
    draft: sumStatus(rows, "draft"),
    cancelled: sumStatus(rows, "cancelled"),
  };
  const { signed, on_signing, draft, cancelled } = statuses;
  return {
    documentsCount,
    employeesCount: rows.length,
    withDocuments,
    withoutDocuments: rows.length - withDocuments,
    statuses,
    /** Сканы и документы сервера со статусом, которого портал не знает. */
    withoutStatus: documentsCount - signed - on_signing - draft - cancelled,
    departments: getDepartments(rows),
  };
};
