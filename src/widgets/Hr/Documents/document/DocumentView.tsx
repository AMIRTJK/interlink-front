import { useEmployee } from "../../EmployeePage/api/useEmployee";
import { parseDocumentKey } from "../lib";
import { LocalDocument } from "./LocalDocument";
import { ServerDocument } from "./server/ServerDocument";
import { DocumentNotFound } from "./ui/DocumentNotFound";

interface IProps {
  employeeId: number;
  documentKey: string;
}

export const DocumentView = ({ employeeId, documentKey }: IProps) => {
  // ФИО только подписывает шапку: без ответа сервера документ всё равно открывается.
  const { employee } = useEmployee(employeeId);
  const employeeName = employee?.fullName ?? "";

  if (!Number.isInteger(employeeId) || employeeId <= 0) {
    return <DocumentNotFound employeeId={null} />;
  }
  const parsed = parseDocumentKey(documentKey);
  if (!parsed?.id) return <DocumentNotFound employeeId={employeeId} />;

  return parsed.source === "local" ? (
    <LocalDocument
      id={parsed.id}
      employeeId={employeeId}
      employeeName={employeeName}
      organizationId={employee?.organizationId}
    />
  ) : (
    <ServerDocument
      documentKey={documentKey}
      employeeId={employeeId}
      employeeName={employeeName}
    />
  );
};
