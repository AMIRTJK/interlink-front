import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { EmptyState } from "@shared/ui";
import { AppRoutes } from "@shared/config";
import { useUrlState } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { useEmployeesArchive } from "../../Employees/archive";
import { ARCHIVED_STATUS } from "../../Employees/model";
import { useEmployee } from "../../EmployeePage/api/useEmployee";
import { ArchiveNote } from "../../EmployeePage/ui/ArchiveNote";
import { useHrDocuments } from "../api";
import { findMissingTypes, formatDocumentsCount, getLocalKey } from "../lib";
import type { ILocalDocument } from "../model";
import { getDocumentPath } from "../paths";
import { ALL_CATEGORIES, FOLDER_URL_DEFAULTS, HIGHLIGHT_MS } from "./model";
import { getListSearch, rememberListSearch } from "./session";
import { DocumentsSection } from "./ui/DocumentsSection";
import { EmployeeCard } from "./ui/EmployeeCard";
import { FolderHeader } from "./ui/FolderHeader";
import { DocumentsSkeleton, EmployeeCardSkeleton } from "./ui/FolderSkeleton";
import { MissingDocuments } from "./ui/MissingDocuments";
import "./sheet.css";

const AddDocumentsDialog = lazy(() =>
  import("../addDialog/AddDocumentsDialog").then((m) => ({ default: m.AddDocumentsDialog })),
);

/** Личное дело сотрудника: сведения о нём, документы и недостающие обязательные. */
export const EmployeeFolder = ({ employeeId }: { employeeId: number }) => {
  const navigate = useNavigate();
  const { state: locationState, search: folderSearch } = useLocation();
  // Запоминаем при входе: смена вида переписывает запись истории без state.
  const [listSearch] = useState(() => getListSearch(locationState));
  useEffect(() => rememberListSearch(listSearch), [listSearch]);
  const registryLocation = { pathname: AppRoutes.HR_DOCUMENTS, search: listSearch };

  const { employee: loaded, isLoading, isNotFound, refetch } = useEmployee(employeeId);
  const { archive } = useEmployeesArchive();
  const archiveRecord = archive[employeeId];
  const employee = loaded && archiveRecord ? { ...loaded, status: ARCHIVED_STATUS } : loaded;

  const {
    documents,
    types,
    isLoading: isDocumentsLoading,
    isServerError,
    isLocalError,
    refetch: refetchDocuments,
  } = useHrDocuments(employeeId);
  // По неполному списку нельзя судить, чего не хватает.
  const isComplete = !isDocumentsLoading && !isServerError && !isLocalError;

  const [, setUrlState] = useUrlState(FOLDER_URL_DEFAULTS);
  const [isAdding, setIsAdding] = useState(false);
  const [newKeys, setNewKeys] = useState<string[]>([]);

  useEffect(() => {
    if (newKeys.length === 0) return;
    const timer = setTimeout(() => setNewKeys([]), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [newKeys]);

  const handleCreated = (created: ILocalDocument[]) => {
    setIsAdding(false);
    const [first, ...others] = created;
    if (!first) return;
    if (others.length === 0) {
      navigate(getDocumentPath(employeeId, getLocalKey(first.id)), {
        state: { listSearch, folderSearch },
      });
      return;
    }
    toast.success(`Добавлено: ${formatDocumentsCount(created.length)}`);
    // Отбор по категории мог бы спрятать новые документы.
    setUrlState({ category: ALL_CATEGORIES });
    setNewKeys(created.map(({ id }) => getLocalKey(id)));
  };

  const renderContent = () => {
    if (isNotFound) {
      return (
        <EmptyState
          title="Сотрудник не найден"
          description="Возможно, его удалили или ссылка неверна."
          actionText="К реестру документов"
          onAction={() => navigate(registryLocation)}
        />
      );
    }
    if (isLoading) {
      return (
        <>
          <EmployeeCardSkeleton />
          <DocumentsSkeleton />
        </>
      );
    }
    if (!employee) {
      return (
        <EmptyState
          title="Не удалось загрузить сотрудника"
          description="Проверьте соединение и попробуйте ещё раз."
          actionText="Повторить"
          onAction={() => refetch()}
        />
      );
    }
    return (
      <>
        <EmployeeCard employee={employee} documentsCount={isComplete ? documents.length : null} />
        {archiveRecord && <ArchiveNote record={archiveRecord} />}
        <DocumentsSection
          documents={documents}
          isLoading={isDocumentsLoading}
          isServerError={isServerError}
          isLocalError={isLocalError}
          onRetry={() => void refetchDocuments()}
          onAdd={() => setIsAdding(true)}
          newKeys={newKeys}
          listSearch={listSearch}
        />
        {/* С уволенного обязательные документы уже не собирают. */}
        {isComplete && !archiveRecord && (
          <MissingDocuments
            employee={employee}
            types={findMissingTypes(documents, types)}
            onCreated={handleCreated}
          />
        )}
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1232px] space-y-5 py-2">
      <FolderHeader
        registryLocation={registryLocation}
        onAdd={employee ? () => setIsAdding(true) : undefined}
      />
      {renderContent()}

      <Suspense fallback={null}>
        <AnimatePresence>
          {isAdding && employee && (
            <AddDocumentsDialog
              key="add-documents"
              employee={employee}
              onClose={() => setIsAdding(false)}
              onCreated={handleCreated}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
};
