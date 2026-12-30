import { EmptyState } from "@shared/ui";
import { useHrDocuments } from "../../api";
import { DocumentNotFound } from "../ui/DocumentNotFound";
import { DocumentSkeleton } from "../ui/DocumentSkeleton";
import { ServerDocumentView } from "./ServerDocumentView";

interface IProps {
  documentKey: string;
  employeeId: number;
  employeeName: string;
}

/** Отдельной ручки для одного документа нет: ищем его в списке сотрудника. */
export const ServerDocument = ({ documentKey, employeeId, employeeName }: IProps) => {
  const { documents, isLoading, isServerError, refetch } = useHrDocuments(employeeId);
  const item = documents.find(({ key }) => key === documentKey);

  if (item?.server) {
    return (
      <ServerDocumentView
        item={item}
        file={item.server}
        employeeName={employeeName}
        onSaved={refetch}
      />
    );
  }
  if (isLoading) return <DocumentSkeleton />;
  if (isServerError) {
    return (
      <EmptyState
        title="Не удалось загрузить документ"
        description="Проверьте соединение и попробуйте ещё раз."
        actionText="Повторить"
        onAction={() => void refetch()}
      />
    );
  }
  return <DocumentNotFound employeeId={employeeId} />;
};
