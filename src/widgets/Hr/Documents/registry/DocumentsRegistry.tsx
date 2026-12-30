import { lazy, Suspense, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { EmptyState } from "@shared/ui";
import { COMMON_TEXTS } from "@shared/config";
import { NoBackendNote } from "../../common";
import { EmployeesPagination } from "../../Employees/EmployeesPagination";
import { useHrDocuments, useRegistryEmployees } from "../api";
import { buildRows, filterRows, searchRows } from "./lib";
import { FolderCard } from "./ui/FolderCard";
import { IncompleteNote } from "./ui/IncompleteNote";
import { RegistryHeading } from "./ui/RegistryHeading";
import { RegistrySkeleton } from "./ui/RegistrySkeleton";
import { RegistryTable } from "./ui/RegistryTable";
import { RegistryToolbar } from "./ui/RegistryToolbar";
import { useRegistryUrlState } from "./useRegistryUrlState";
import "./registry.css";

const DocumentsAnalyticsDialog = lazy(() =>
  import("./analytics").then((m) => ({ default: m.DocumentsAnalyticsDialog })),
);

/** Реестр кадровых документов в разрезе сотрудников. */
export const DocumentsRegistry = () => {
  const { search: listSearch } = useLocation();
  const url = useRegistryUrlState();
  const { employees, ...staff } = useRegistryEmployees();
  const { documents, ...store } = useHrDocuments();
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  // Скелетон — только до первого ответа: повторная загрузка документов после
  // отказа сервера не должна прятать список.
  const [hasDocumentsAnswer, setHasDocumentsAnswer] = useState(false);
  if (!store.isLoading && !hasDocumentsAnswer) setHasDocumentsAnswer(true);

  const rows = buildRows(employees, documents);
  const foundRows = searchRows(rows, url.search);
  const selectedRows = filterRows(foundRows, url.filter);

  const isLoading = staff.isLoading || (store.isLoading && !hasDocumentsAnswer);
  const isRetrying = store.isLoading && hasDocumentsAnswer;
  const isIncomplete = store.isServerError || store.isLocalError || isRetrying;
  const isReady = !isLoading && !staff.isError;
  const isSelection = url.search !== "" || url.filter !== "all";

  const totalPages = Math.max(1, Math.ceil(selectedRows.length / url.pageSize));
  const page = Math.min(url.page, totalPages);
  const pageRows = selectedRows.slice((page - 1) * url.pageSize, page * url.pageSize);

  const renderList = () => {
    if (isLoading) return <RegistrySkeleton view={url.view} />;
    if (staff.isError) {
      return (
        <EmptyState
          title="Не удалось загрузить сотрудников"
          description="Проверьте соединение и попробуйте ещё раз."
          actionText={COMMON_TEXTS.retry}
          onAction={() => void staff.refetch()}
        />
      );
    }
    if (rows.length === 0) {
      return (
        <EmptyState
          title="Сотрудников пока нет"
          description="Добавьте сотрудника в разделе «Сотрудники» — здесь появится его папка."
        />
      );
    }
    if (selectedRows.length === 0) {
      return (
        <EmptyState
          title="Ничего не найдено"
          description="Под поиск и фильтр никто не подходит."
          actionText="Сбросить отбор"
          onAction={url.resetSelection}
        />
      );
    }
    if (url.view === "table") {
      return (
        <RegistryTable
          rows={pageRows}
          listSearch={listSearch}
          isIncomplete={isIncomplete}
          isSelection={isSelection}
        />
      );
    }
    return (
      <div className="hr-docs-grid">
        {pageRows.map((row) => (
          <FolderCard
            key={row.employee.id}
            row={row}
            listSearch={listSearch}
            isIncomplete={isIncomplete}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <RegistryToolbar
        foundRows={foundRows}
        total={rows.length}
        filter={url.filter}
        onFilter={url.setFilter}
        search={url.searchText}
        onSearch={url.setSearchText}
        view={url.view}
        onView={url.setView}
        onOpenAnalytics={() => setIsAnalyticsOpen(true)}
      />

      <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-th-high/60">
        <NoBackendNote>
          Документы, созданные на портале, хранятся только в этом браузере: другим пользователям они
          не видны.
        </NoBackendNote>
        {isReady && isIncomplete && (
          <IncompleteNote
            isServerError={store.isServerError}
            isLocalError={store.isLocalError}
            isRetrying={isRetrying}
            onRetry={() => void store.refetch()}
          />
        )}
        <RegistryHeading
          count={isReady ? selectedRows.length : null}
          total={rows.length}
          search={url.search}
          filter={url.filter}
          onClearSearch={url.clearSearch}
          onClearFilter={() => url.setFilter("all")}
          onReset={url.resetSelection}
        />
      </div>

      {renderList()}

      {isReady && selectedRows.length > 0 && (
        <EmployeesPagination
          total={selectedRows.length}
          page={page}
          totalPages={totalPages}
          pageSize={url.pageSize}
          onPage={url.setPage}
          onPageSize={url.setPageSize}
        />
      )}

      <AnimatePresence>
        {isAnalyticsOpen && isReady && (
          <Suspense key="documents-analytics" fallback={null}>
            <DocumentsAnalyticsDialog
              rows={selectedRows}
              isSelection={isSelection}
              isIncomplete={isIncomplete}
              onClose={() => setIsAnalyticsOpen(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
};
