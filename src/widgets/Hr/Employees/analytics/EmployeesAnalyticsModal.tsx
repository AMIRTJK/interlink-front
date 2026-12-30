import { useRef } from "react";
import dayjs from "dayjs";
import { EmptyState } from "@shared/ui";
import { HrDialog, NoBackendNote } from "../../common";
import type { IEmployee } from "../model";
import type { IEmployeesFilters } from "../filters";
import type { TSection } from "./model";
import { useAnalyticsState } from "./useAnalyticsState";
import { usePrintMode } from "./usePrintMode";
import { AnalyticsFilters } from "./ui/AnalyticsFilters";
import { AnalyticsHeader } from "./ui/AnalyticsHeader";
import { ChartCard } from "./ui/ChartCard";
import { SalaryTabs } from "./ui/SalaryTabs";
import { Summary } from "./ui/Summary";
import "./analytics.css";
import "./print.css";

interface IProps {
  employees: IEmployee[];
  listFilters: IEmployeesFilters;
  onClose: () => void;
  onExport: () => Promise<void> | void;
}

const TIMESHEET_NOTE =
  "Табель с сервера не приходит: явка и график табеля — демонстрационные. Остальное посчитано по настоящим данным сотрудников.";
const HIRE_NOTE =
  "Дата приёма и табель с сервера не приходят: принятые в этом году, стаж, приём по годам и явка — демонстрационные. Остальное посчитано по настоящим данным сотрудников.";

export const EmployeesAnalyticsModal = ({ employees, listFilters, onClose, onExport }: IProps) => {
  const state = useAnalyticsState(employees, listFilters);
  const contentRef = useRef<HTMLDivElement>(null);
  usePrintMode();

  const handleSection = (section: TSection) => {
    state.setSection(section);
    contentRef.current?.scrollTo({ top: 0 });
  };

  return (
    <HrDialog label="Аналитика персонала" onClose={onClose} size="screen">
      <div className="hr-analytics flex min-h-0 flex-1 flex-col">
        <AnalyticsHeader
          section={state.section}
          onSection={handleSection}
          commonView={state.commonView}
          onAllViews={state.setAllViews}
          onExport={onExport}
        />

        <div
          ref={contentRef}
          className="hr-analytics__content min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3 sm:px-6 sm:py-4"
        >
          <p className="hr-analytics__print-only text-xs">
            Отчёт от {dayjs().format("DD.MM.YYYY")}. Сотрудников в выборке: {state.selectedCount} из{" "}
            {employees.length}.
          </p>

          <AnalyticsFilters
            employees={employees}
            selectedCount={state.selectedCount}
            filters={state.filters}
            onPatch={state.patchFilters}
            search={state.search}
            onSearch={state.setSearch}
            isHireDemo={state.isHireDemo}
            isCurrencyKnown={state.isCurrencyKnown}
            canApplyListFilters={state.canApplyListFilters}
            onApplyListFilters={state.applyListFilters}
            canReset={state.isFiltered}
            onReset={state.resetFilters}
          />

          <NoBackendNote className="hr-analytics__block">
            {state.isHireDemo ? HIRE_NOTE : TIMESHEET_NOTE}
          </NoBackendNote>

          {state.selectedCount === 0 ? (
            <EmptyState
              title="Сотрудники не найдены"
              description={
                state.isFiltered
                  ? "Под выбранные фильтры никто не подходит."
                  : "В списке пока нет сотрудников, считать нечего."
              }
              actionText={state.isFiltered ? "Сбросить фильтры" : undefined}
              onAction={state.resetFilters}
            />
          ) : (
            <>
              <Summary metrics={state.metrics} facts={state.facts} />
              <div className="hr-analytics__cards grid grid-cols-1 items-start gap-3.5 lg:grid-cols-2">
                {state.cards.map((card) => (
                  <ChartCard
                    key={card.key}
                    data={card}
                    view={state.views[card.key]}
                    onView={(view) => state.setView(card.key, view)}
                    toolbar={
                      card.key === "salary" && (
                        <SalaryTabs
                          mode={state.salaryMode}
                          onMode={state.setSalaryMode}
                          currencies={state.salaryCurrencies}
                          currency={state.salaryCurrency}
                          onCurrency={state.setSalaryCurrency}
                        />
                      )
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </HrDialog>
  );
};
