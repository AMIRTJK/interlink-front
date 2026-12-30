import { useState, useMemo, useCallback } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAdminUser } from "@entities/hr";
import { toast } from "@shared/lib/toast";
import {
  ARCHIVED_STATUS,
  IEmployee,
  TEmployeesView,
  EMPLOYEES_VIEW_STORAGE_KEY,
  normalizeUsers,
  exportUsersExcel,
} from "./model";
import { ALL, applyEmployeesFilters } from "./filters";
import { useEmployeesArchive } from "./archive";
import { useEmployeesUrlFilters } from "./useEmployeesUrlFilters";

/** Отбор идёт на клиенте, поэтому список нужен целиком. */
const REGISTRY_PARAMS: IUsersParams = { with_departments: 1, with_roles: 1, per_page: 1000 };

interface IUsersParams {
  with_departments: number;
  with_roles: number;
  per_page: number;
  search?: string;
}

interface IUsersResponse {
  data?: IAdminUser[] | { data?: IAdminUser[] };
}

const toEmployees = (response?: IUsersResponse): IEmployee[] => {
  const page = response?.data;
  return normalizeUsers(Array.isArray(page) ? page : (page?.data ?? []));
};

export const useEmployeesLogic = () => {
  const [view, setView] = useState<TEmployeesView>(() => {
    try {
      const saved = localStorage.getItem(EMPLOYEES_VIEW_STORAGE_KEY);
      if (saved === "table" || saved === "cards") return saved;
    } catch {
      // ignore storage errors
    }
    return "table";
  });

  const handleSetView = useCallback((newView: TEmployeesView) => {
    setView(newView);
    try {
      localStorage.setItem(EMPLOYEES_VIEW_STORAGE_KEY, newView);
    } catch {
      // ignore storage errors
    }
  }, []);

  const {
    search,
    searchText,
    setSearchText,
    filters,
    setFilters,
    isArchiveView,
    setIsArchiveView,
    page,
    setPage,
    pageSize,
    setPageSize,
  } = useEmployeesUrlFilters();
  const [showFilter, setShowFilter] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IAdminUser | null>(null);
  const [viewing, setViewing] = useState<IEmployee | null>(null);
  const [archiving, setArchiving] = useState<IEmployee | null>(null);
  const { archive, moveToArchive, restore } = useEmployeesArchive();

  const queryParams = useMemo<IUsersParams>(
    () => (search.trim() ? { ...REGISTRY_PARAMS, search: search.trim() } : REGISTRY_PARAMS),
    [search],
  );

  const { data, isLoading, isError, refetch } = useGetQuery<IUsersParams, IUsersResponse>({
    url: ApiRoutes.GET_USERS,
    params: queryParams,
    useToken: true,
  });

  const foundEmployees = useMemo(() => toEmployees(data), [data]);
  const allEmployees = useMemo(
    () => foundEmployees.filter(({ id }) => id in archive === isArchiveView),
    [foundEmployees, archive, isArchiveView],
  );

  // Аналитика, настройки и «Требуют внимания» считаются по всем сотрудникам, даже
  // когда в списке введён поиск. Без поиска ключ совпадает со списком — лишнего запроса нет.
  const { data: registryData } = useGetQuery<IUsersParams, IUsersResponse>({
    url: ApiRoutes.GET_USERS,
    params: REGISTRY_PARAMS,
    useToken: true,
  });
  // Пока весь реестр грузится, показываем уже найденных, а не пустое окно.
  const registry = useMemo(
    () =>
      (registryData ? toEmployees(registryData) : foundEmployees).filter(
        ({ id }) => !(id in archive),
      ),
    [registryData, foundEmployees, archive],
  );

  const employees = useMemo(
    () => {
      const selected = applyEmployeesFilters(allEmployees, filters);
      // Статус подменяем после отбора: фильтр «Статус» ищет по прежнему.
      return isArchiveView
        ? selected.map((employee) => ({ ...employee, status: ARCHIVED_STATUS }))
        : selected;
    },
    [allEmployees, filters, isArchiveView],
  );

  const totalPages = Math.max(1, Math.ceil(employees.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = employees.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const openCreate = useCallback(() => {
    setEditing(null);
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((e: IEmployee) => {
    setEditing(e.raw);
    setModalOpen(true);
  }, []);

  const openDuplicate = useCallback((e: IEmployee) => {
    setEditing({ ...e.raw, id: undefined as unknown as number });
    setModalOpen(true);
  }, []);

  const handleExportExcel = useCallback(async () => {
    const params: Record<string, unknown> = {};
    if (searchText.trim()) params.search = searchText.trim();
    if (filters.status !== ALL) params.status = filters.status;
    if (filters.department !== ALL) params.department = filters.department;
    if (filters.salaryMin) params.salary_min = filters.salaryMin;
    if (filters.salaryMax) params.salary_max = filters.salaryMax;
    try {
      await exportUsersExcel(params);
    } catch {
      toast.error("Не удалось скачать файл");
    }
  }, [searchText, filters]);

  return {
    view, setView: handleSetView,
    search: searchText, setSearch: setSearchText,
    filters, setFilters,
    setPage,
    pageSize, setPageSize,
    showFilter, setShowFilter,
    showSettings, setShowSettings,
    showAnalytics, setShowAnalytics,
    modalOpen, setModalOpen,
    editing, setEditing,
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
  };
};
