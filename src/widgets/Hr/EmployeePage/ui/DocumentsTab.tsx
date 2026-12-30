import { FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { NoBackendNote } from "../../common";
import { useHrDocuments } from "../../Documents/api";
import { LoadWarning } from "../../Documents/folder/ui/LoadWarning";
import { getFolderPath } from "../../Documents/paths";
import { DocumentRow } from "./DocumentRow";
import { TabList } from "./TabList";

export const DocumentsTab = ({ employeeId }: { employeeId: number }) => {
  const { documents, isLoading, isServerError, isLocalError, refetch } =
    useHrDocuments(employeeId);
  const hasDocuments = documents.length > 0;
  const hasLocal = documents.some(({ local }) => local);
  const hasNumbers = documents.some(({ number }) => number);

  const handleRetry = () => void refetch();

  return (
    <>
      {hasDocuments && (hasLocal || !hasNumbers) && (
        <NoBackendNote isCompact className="mb-3 max-w-full whitespace-normal">
          {hasLocal
            ? "Созданные на портале документы хранятся только в этом браузере"
            : "Номера документов появятся с бэкендом"}
        </NoBackendNote>
      )}
      {hasDocuments && (
        <LoadWarning
          isServerError={isServerError}
          isLocalError={isLocalError}
          onRetry={handleRetry}
          className="mb-3"
        />
      )}
      <TabList
        isLoading={isLoading}
        // Сбой одного источника не прячет список: в строках может быть несохранённый срок.
        isError={(isServerError || isLocalError) && !hasDocuments}
        isEmpty={!hasDocuments}
        onRetry={handleRetry}
        errorTitle="Не удалось загрузить документы"
        emptyTitle="Документов пока нет"
        emptyDescription="Здесь появятся кадровые документы сотрудника."
      >
        {documents.map((item) => (
          <DocumentRow key={item.key} item={item} />
        ))}
      </TabList>
      <Link
        to={getFolderPath(employeeId)}
        className="mt-4 inline-flex items-center gap-2 rounded-md text-sm font-medium text-th-accent-600 outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-700 focus-visible:outline-2 dark:text-th-accent-400 dark:hover:text-th-accent-300"
      >
        <FolderOpen size={16} aria-hidden /> Открыть личное дело
      </Link>
    </>
  );
};
