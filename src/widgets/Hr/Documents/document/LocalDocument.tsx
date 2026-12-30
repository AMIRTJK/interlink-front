import { EmptyState } from "@shared/ui";
import { useLocalDocument } from "../api";
import { FilesWorkspace } from "./files/FilesWorkspace";
import { SheetDocument } from "./sheet/SheetDocument";
import { DocumentNotFound } from "./ui/DocumentNotFound";
import { DocumentSkeleton } from "./ui/DocumentSkeleton";

interface IProps {
  id: string;
  employeeId: number;
  employeeName: string;
  /** `undefined` — сотрудник ещё не загружен. */
  organizationId: number | null | undefined;
}

/** Документ временного хранилища: лист A4 или файлы. */
export const LocalDocument = ({ id, employeeId, employeeName, organizationId }: IProps) => {
  const { data: document, isLoading, refetch } = useLocalDocument(id);

  if (isLoading) return <DocumentSkeleton />;
  if (document === undefined) {
    return (
      <EmptyState
        title="Не удалось открыть документ"
        description="Браузер не отдал сохранённые данные. Проверьте, не открыто ли приватное окно."
        actionText="Повторить"
        onAction={() => void refetch()}
      />
    );
  }
  // Чужой сотрудник в адресе: под его именем документ показывать нельзя.
  if (!document || document.employeeId !== employeeId) {
    return <DocumentNotFound employeeId={employeeId} />;
  }
  return document.format === "a4" ? (
    <SheetDocument
      document={document}
      employeeName={employeeName}
      organizationId={organizationId}
      onRefresh={() => void refetch()}
    />
  ) : (
    <FilesWorkspace document={document} employeeName={employeeName} />
  );
};
