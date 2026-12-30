import { useState } from "react";
import { DEFAULT_CURRENCY, type IEmployee } from "../model";
import {
  ALL,
  applyEmployeesFilters,
  EMPTY_EMPLOYEES_FILTERS,
  hasActiveFilters,
  hasCurrencies,
  hasHireDates,
  type IEmployeesFilters,
} from "../filters";
import {
  CARD_SECTION,
  DEFAULT_VIEWS,
  type TCardKey,
  type TChartView,
  type TSalaryMode,
  type TSection,
} from "./model";
import { getHireDates, getTimesheet } from "./demoData";
import { listCurrencies } from "./lib/aggregates";
import { buildCards } from "./lib/buildCards";
import { buildFacts, buildMetrics } from "./lib/buildSummary";

const normalizeName = (text: string) => text.trim().toLowerCase().replace(/ё/g, "е");

/** Один вид для всех карточек: общий переключатель перекрывает личный выбор. */
const sameViews = (view: TChartView): Record<TCardKey, TChartView> => ({
  statuses: view,
  departments: view,
  positions: view,
  salary: view,
  gender: view,
  age: view,
  hires: view,
  tenure: view,
  timesheet: view,
});

/** Отбор, раздел и вид каждого графика окна аналитики. */
export const useAnalyticsState = (employees: IEmployee[], listFilters: IEmployeesFilters) => {
  const [filters, setFilters] = useState(EMPTY_EMPLOYEES_FILTERS);
  const [search, setSearch] = useState("");
  const [section, setSection] = useState<TSection>("all");
  const [views, setViews] = useState(DEFAULT_VIEWS);
  const [salaryMode, setSalaryMode] = useState<TSalaryMode>("top");
  const [pickedCurrency, setPickedCurrency] = useState<string | null>(null);

  const isHireDemo = !hasHireDates(employees);
  const isCurrencyKnown = hasCurrencies(employees);
  // Отбор по данным, которых сервер не прислал, снимаем: поля для него выключены.
  const applicableListFilters = {
    ...listFilters,
    ...(isHireDemo && { tenure: ALL, hiredFrom: "", hiredTo: "" }),
    ...(!isCurrencyKnown && { currency: ALL }),
  };

  const name = normalizeName(search);
  const selected = applyEmployeesFilters(employees, filters).filter((e) =>
    normalizeName(e.fullName).includes(name),
  );

  // Выбранной валюты может не остаться после отбора — тогда снова самая частая.
  const salaryCurrencies = listCurrencies(selected);
  const salaryCurrency =
    salaryCurrencies.find((currency) => currency === pickedCurrency) ??
    salaryCurrencies[0] ??
    DEFAULT_CURRENCY;

  const summary = {
    employees: selected,
    hireDates: getHireDates(selected, isHireDemo),
    isHireDemo,
    timesheet: getTimesheet(selected),
  };
  const cards = buildCards({ ...summary, salaryMode, salaryCurrency }).filter(
    ({ key }) => section === "all" || CARD_SECTION[key] === section,
  );

  const viewValues = new Set(Object.values(views));
  const [firstView] = viewValues;

  return {
    filters,
    patchFilters: (patch: Partial<IEmployeesFilters>) =>
      setFilters((current) => ({ ...current, ...patch })),
    search,
    setSearch,
    canApplyListFilters: hasActiveFilters(applicableListFilters),
    applyListFilters: () => setFilters(applicableListFilters),
    isFiltered: search !== "" || hasActiveFilters(filters),
    resetFilters: () => {
      setFilters(EMPTY_EMPLOYEES_FILTERS);
      setSearch("");
    },
    section,
    setSection,
    views,
    setView: (key: TCardKey, view: TChartView) =>
      setViews((current) => ({ ...current, [key]: view })),
    commonView: viewValues.size === 1 ? (firstView ?? null) : null,
    setAllViews: (view: TChartView) => setViews(sameViews(view)),
    salaryMode,
    setSalaryMode,
    salaryCurrencies,
    salaryCurrency,
    setSalaryCurrency: setPickedCurrency,
    isHireDemo,
    isCurrencyKnown,
    selectedCount: selected.length,
    cards,
    metrics: buildMetrics(summary),
    facts: buildFacts(summary),
  };
};
