import { NoBackendNote } from "../../common";
import { useEmployeeDocuments } from "../api/useEmployeeDocuments";
import { DocumentRow } from "./DocumentRow";
import { TabList } from "./TabList";

export const DocumentsTab = ({ employeeId }: { employeeId: number }) => {
  const { documents, isLoading, isError, refetch } = useEmployeeDocuments(employeeId);
  const hasDocuments = documents.length > 0;
  const hasNumbers = documents.some((document) => document.number);

  // Сохранение уже запустило обновление списка: ждём его, а не шлём второй запрос.
  const handleSaved = () => refetch({ cancelRefetch: false });

  return (
    <>
      {hasDocuments && !hasNumbers && (
        <NoBackendNote isCompact className="mb-3">
          Номера документов появятся с бэкендом
        </NoBackendNote>
      )}
      <TabList
        isLoading={isLoading}
        // Сбой фонового обновления не прячет список: в строках может быть несохранённый срок.
        isError={isError && !hasDocuments}
        isEmpty={!hasDocuments}
        onRetry={() => refetch()}
        errorTitle="Не удалось загрузить документы"
        emptyTitle="Документов пока нет"
        emptyDescription="Здесь появятся кадровые документы сотрудника."
      >
        {documents.map((document) => (
          <DocumentRow key={document.id} document={document} onSaved={handleSaved} />
        ))}
      </TabList>
    </>
  );
};
