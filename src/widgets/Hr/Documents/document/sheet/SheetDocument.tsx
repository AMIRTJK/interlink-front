import { formatDate } from "../../../EmployeePage/lib";
import { NO_NUMBER, type ILocalDocument } from "../../model";
import { LocalExpiry } from "../ui/LocalExpiry";
import { useFolderBack } from "../useFolderLink";
import { SheetScreen } from "./SheetScreen";

interface IProps {
  document: ILocalDocument;
  employeeName: string;
  organizationId: number | null | undefined;
  onRefresh: () => void;
}

/** Кадровый документ с текстом. */
export const SheetDocument = ({ document, employeeName, organizationId, onRefresh }: IProps) => (
  <SheetScreen
    document={document}
    back={useFolderBack(document.employeeId)}
    eyebrow="Редактор документа"
    details={[
      document.number ? `${document.number} (временный номер)` : NO_NUMBER,
      employeeName,
      formatDate(document.createdAt),
    ]}
    note="Текст, версии, статусы и файлы документа хранятся только в этом браузере."
    organizationId={organizationId}
    onRefresh={onRefresh}
    statusExtra={<LocalExpiry document={document} />}
  />
);
