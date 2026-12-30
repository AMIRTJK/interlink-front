import { lazy, Suspense, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { IAdminUser } from "@entities/hr";
import { EmptyState } from "@shared/ui";
import { cn, pickUrlOption, useUrlState } from "@shared/lib";
import { AppRoutes } from "@shared/config";
import { EmployeeArchiveDialog, useEmployeesArchive } from "../Employees/archive";
import { ARCHIVED_STATUS } from "../Employees/model";
import { useEmployee } from "./api/useEmployee";
import { readListSearch } from "./lib";
import {
  DEFAULT_EMPLOYEE_TAB,
  EMPLOYEE_TAB_KEYS,
  PANEL_CLASS,
  TAB_ID_PREFIX,
  TAB_PANEL_ID,
  TAB_URL_DEFAULTS,
} from "./model";
import { ArchiveNote } from "./ui/ArchiveNote";
import { InfoTab } from "./ui/InfoTab";
import { PageHeader } from "./ui/PageHeader";
import { PageSkeleton } from "./ui/PageSkeleton";
import { PageTabs } from "./ui/PageTabs";
import { RecordTab } from "./ui/RecordTab";

const EmployeeFormModal = lazy(() =>
  import("@features/Hr/ui/EmployeeFormModal").then((m) => ({
    default: m.EmployeeFormModal,
  })),
);

interface IProps {
  employeeId: number;
}

export const EmployeePageWidget = ({ employeeId }: IProps) => {
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  // Запоминаем при входе: смена вкладки переписывает запись истории без state.
  const [listSearch] = useState(() => readListSearch(locationState));
  const listLocation = { pathname: AppRoutes.HR_EMPLOYEES, search: listSearch };

  const { employee: loaded, isLoading, isNotFound, refetch } = useEmployee(employeeId);
  const { archive, moveToArchive, restore } = useEmployeesArchive();
  const archiveRecord = archive[employeeId];
  const employee = loaded && archiveRecord ? { ...loaded, status: ARCHIVED_STATUS } : loaded;

  const [urlState, setUrlState] = useUrlState(TAB_URL_DEFAULTS);
  const tab = pickUrlOption(urlState.tab, EMPLOYEE_TAB_KEYS, DEFAULT_EMPLOYEE_TAB);

  // Снимок на момент открытия: фоновое обновление страницы не сбросит ввод в форме.
  // После закрытия форма остаётся смонтированной, иначе не сработали бы обработчики
  // её незавершённого сохранения.
  const [editing, setEditing] = useState<IAdminUser | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const handleEdit = () => {
    if (!employee) return;
    setEditing(employee.raw);
    setIsFormOpen(true);
  };

  // Форма обновляет только список сотрудников и закрывается сама после сохранения.
  const handleFormClose = () => {
    setIsFormOpen(false);
    refetch();
  };

  const handleArchive = () => {
    if (employee && archiveRecord) restore(employee);
    else setIsArchiving(true);
  };

  const renderContent = () => {
    if (isNotFound) {
      return (
        <EmptyState
          title="Сотрудник не найден"
          description="Возможно, его удалили или ссылка неверна."
          actionText="Все сотрудники"
          onAction={() => navigate(listLocation)}
        />
      );
    }
    if (isLoading) return <PageSkeleton />;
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
        <PageHeader
          employee={employee}
          onEdit={handleEdit}
          onArchive={handleArchive}
        />
        {archiveRecord && <ArchiveNote record={archiveRecord} />}
        <PageTabs active={tab} onChange={(next) => setUrlState({ tab: next })} />
        <div
          key={tab}
          role="tabpanel"
          id={TAB_PANEL_ID}
          aria-labelledby={`${TAB_ID_PREFIX}${tab}`}
          className={cn(PANEL_CLASS, "p-5")}
        >
          {tab === "info" ? (
            <InfoTab employee={employee} />
          ) : (
            <RecordTab tab={tab} employeeId={employee.id} />
          )}
        </div>
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[846px] space-y-4 py-2">
      <Link
        to={listLocation}
        className="inline-flex items-center gap-2 rounded-md text-sm text-slate-600 outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-300 dark:hover:text-th-accent-400"
      >
        <ArrowLeft size={15} aria-hidden /> Все сотрудники
      </Link>

      {renderContent()}

      <AnimatePresence>
        {isArchiving && employee && (
          <EmployeeArchiveDialog
            key="employee-archive"
            employee={employee}
            onConfirm={(record) => moveToArchive(employee, record)}
            onClose={() => setIsArchiving(false)}
          />
        )}
      </AnimatePresence>

      {editing && (
        <Suspense fallback={null}>
          <EmployeeFormModal open={isFormOpen} onClose={handleFormClose} employee={editing} />
        </Suspense>
      )}
    </div>
  );
};
