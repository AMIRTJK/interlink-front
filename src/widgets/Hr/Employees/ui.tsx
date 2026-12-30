import React, { lazy, Suspense, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { EmptyState, Loader } from "@shared/ui";
import { AppRoutes } from "@shared/config";
import type { IEmployee } from "./model";
import { NoBackendNote } from "../common";
import { useHrDocuments } from "../Documents/api";
import { AppliedFilters } from "./AppliedFilters";
import { AttentionSection } from "./attention";
import { EmployeesToolbar } from "./EmployeesToolbar";
import { EmployeesTable } from "./EmployeesTable";
import { EmployeesCards } from "./EmployeesCards";
import { EmployeeArchiveDialog, isArchived } from "./archive";
import { hasActiveFilters } from "./filters";
import { EmployeesPagination } from "./EmployeesPagination";
import { useEmployeesLogic } from "./lib";

const EmployeeFormModal = lazy(() =>
  import("@features/Hr/ui/EmployeeFormModal").then((m) => ({
    default: m.EmployeeFormModal,
  })),
);
const EmployeesFilterModal = lazy(() =>
  import("./EmployeesFilterModal").then((m) => ({
    default: m.EmployeesFilterModal,
  })),
);
const HrSettingsModal = lazy(() =>
  import("../Settings").then((m) => ({ default: m.HrSettingsModal })),
);
const EmployeesAnalyticsModal = lazy(() =>
  import("./analytics").then((m) => ({
    default: m.EmployeesAnalyticsModal,
  })),
);
const EmployeeProfileModal = lazy(() =>
  import("./EmployeeProfileModal").then((m) => ({
    default: m.EmployeeProfileModal,
  })),
);

export const EmployeesWidget: React.FC = () => {
  const {
    view, setView,
    search, setSearch,
    filters, setFilters,
    setPage,
    pageSize, setPageSize,
    showFilter, setShowFilter,
    showSettings, setShowSettings,
    showAnalytics, setShowAnalytics,
    modalOpen, setModalOpen,
    editing,
    viewing, setViewing,
    archiving, setArchiving,
    moveToArchive,
    restore,
    isArchiveView, setIsArchiveView,
    isLoading,
    isError,
    refetch,
    allEmployees,
    registry,
    employees,
    totalPages,
    safePage,
    pageItems,
    openCreate,
    openEdit,
    openDuplicate,
    handleExportExcel,
  } = useEmployeesLogic();

  const { documents } = useHrDocuments();
  const navigate = useNavigate();
  const { search: listSearch } = useLocation();

  // Адрес списка с фильтрами уходит на страницу сотрудника: «Все сотрудники»
  // возвращает к тому же отбору.
  const openPage = (e: IEmployee) =>
    navigate(AppRoutes.HR_EMPLOYEE.replace(":id", String(e.id)), { state: { listSearch } });

  const handleArchive = (e: IEmployee) => {
    if (isArchived(e)) restore(e);
    else setArchiving(e);
  };

  // Форму монтируем при первом открытии и дальше держим: обработчики её мутации
  // (очистка черновика, закрытие) не сработали бы, размонтируй мы её до ответа.
  const [isFormRequested, setIsFormRequested] = useState(false);
  if (modalOpen && !isFormRequested) setIsFormRequested(true);

  return (
    <div className="space-y-4">
      <EmployeesToolbar
        search={search}
        onSearch={setSearch}
        view={view}
        onView={setView}
        isFiltered={hasActiveFilters(filters)}
        isArchiveView={isArchiveView}
        onArchiveView={setIsArchiveView}
        onOpenFilter={() => setShowFilter(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenAnalytics={() => setShowAnalytics(true)}
        onCreate={openCreate}
      />

      {/* Весь реестр нужен названиям: поиск мог исключить отдел из найденных. */}
      <AppliedFilters
        employees={[...registry, ...allEmployees]}
        filters={filters}
        onChange={setFilters}
      />

      {!isArchiveView && (
        <AttentionSection employees={registry} documents={documents} onOpenEmployee={openPage} />
      )}

      {isArchiveView && (
        <NoBackendNote className="mx-auto max-w-2xl">
          Архив хранится в этом браузере, другим пользователям он не виден.
        </NoBackendNote>
      )}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center">
          <Loader />
        </div>
      ) : isError ? (
        <EmptyState
          title="Не удалось загрузить сотрудников"
          description="Проверьте соединение и попробуйте ещё раз."
          actionText="Повторить"
          onAction={() => refetch()}
        />
      ) : employees.length === 0 ? (
        <EmptyState
          title={isArchiveView ? "В архиве никого нет" : "Сотрудники не найдены"}
          description={
            isArchiveView
              ? "Здесь появятся уволенные сотрудники. Проверьте также поиск и фильтры."
              : "Измените поиск или фильтры."
          }
        />
      ) : view === "table" ? (
        <EmployeesTable
          items={pageItems}
          onEdit={openEdit}
          onArchive={handleArchive}
          onOpenPage={openPage}
          onQuickView={setViewing}
        />
      ) : (
        <EmployeesCards
          items={pageItems}
          onEdit={openEdit}
          onArchive={handleArchive}
          onDuplicate={openDuplicate}
          onOpenPage={openPage}
          onQuickView={setViewing}
        />
      )}

      {employees.length > 0 && (
        <EmployeesPagination
          total={employees.length}
          page={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={setPageSize}
        />
      )}

      <AnimatePresence>
        {showFilter && (
          <Suspense key="employees-filter" fallback={null}>
            <EmployeesFilterModal
              employees={allEmployees}
              filters={filters}
              onApply={(next) => {
                setFilters(next);
                setShowFilter(false);
              }}
              onClose={() => setShowFilter(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAnalytics && (
          <Suspense key="employees-analytics" fallback={null}>
            <EmployeesAnalyticsModal
              employees={registry}
              listFilters={filters}
              onClose={() => setShowAnalytics(false)}
              onExport={handleExportExcel}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <Suspense key="hr-settings" fallback={null}>
            <HrSettingsModal employees={registry} onClose={() => setShowSettings(false)} />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewing && (
          <Suspense key="employee-profile" fallback={null}>
            <EmployeeProfileModal
              employee={viewing}
              onClose={() => setViewing(null)}
              onEdit={(e) => {
                setViewing(null);
                openEdit(e);
              }}
              onArchive={(e) => {
                setViewing(null);
                handleArchive(e);
              }}
              onDuplicate={(e) => {
                setViewing(null);
                openDuplicate(e);
              }}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {archiving && (
          <EmployeeArchiveDialog
            key="employee-archive"
            employee={archiving}
            onConfirm={(record) => moveToArchive(archiving, record)}
            onClose={() => setArchiving(null)}
          />
        )}
      </AnimatePresence>

      {isFormRequested && (
        <Suspense fallback={null}>
          <EmployeeFormModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            employee={editing}
          />
        </Suspense>
      )}
    </div>
  );
};
