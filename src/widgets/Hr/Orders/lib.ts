import { useDeferredValue, useState, useMemo } from "react";
import { buildFormData, useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { ICreateOrderDTO, IHrOrder } from "@entities/hr";
import { TOrderStatus, IOrderRecord, normalizeOrders } from "./model";
import { toIsoDate, toOrderMultipartFields } from "./orderPayload";
import { useOrdersUrlFilters } from "./useOrdersUrlFilters";

export const ORDER_STATUS_CONFIG: Record<
  TOrderStatus,
  { bg: string; text: string; dot: string; count: string }
> = {
  draft: {
    bg: "bg-slate-100 dark:bg-th-high",
    text: "text-slate-600 dark:text-slate-300",
    dot: "bg-slate-400",
    count: "text-slate-400 dark:text-slate-400",
  },
  pending: {
    bg: "bg-amber-100 dark:bg-amber-900/35",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    count: "text-amber-500 dark:text-amber-400",
  },
  signed: {
    bg: "bg-emerald-100 dark:bg-emerald-900/35",
    text: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
    count: "text-emerald-500 dark:text-emerald-400",
  },
  approved: {
    bg: "bg-blue-100 dark:bg-blue-900/35",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
    count: "text-blue-500 dark:text-blue-400",
  },
};

export const ORDER_STATUS_FALLBACK = {
  bg: "bg-slate-100 dark:bg-th-high",
  text: "text-slate-500 dark:text-slate-400",
  dot: "bg-slate-400",
};

export const getStatusConfig = (status: string) =>
  ORDER_STATUS_CONFIG[status as TOrderStatus] || ORDER_STATUS_FALLBACK;

const RU_MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const splitDate = (dateStr: string, separator: string) => {
  const [first, second, third, ...rest] = dateStr.split(separator);
  if (first === undefined || second === undefined || third === undefined || rest.length > 0) {
    return null;
  }
  return [first, second, third] as const;
};

const toMonthName = (month: string) => RU_MONTHS_GEN[parseInt(month, 10) - 1] ?? month;

export const parseDate = (dateStr: string) => {
  const dotParts = splitDate(dateStr, ".");
  if (dotParts) {
    const [day, month, year] = dotParts;
    return { day, month: toMonthName(month), year };
  }

  const isoParts = splitDate(dateStr, "-");
  if (isoParts) {
    const [year, month, day] = isoParts;
    return { day, month: toMonthName(month), year };
  }

  return { day: "___", month: "______", year: "____" };
};

interface ICreateOrderRequest {
  payload: ICreateOrderDTO;
  files: File[];
}

export const useOrdersLogic = () => {
  const { data, isLoading } = useGetQuery({
    url: ApiRoutes.GET_HR_ORDERS,
    useToken: true,
  });

  const orders = useMemo<IOrderRecord[]>(() => {
    const raw = (data?.data?.data || data?.data || data || []) as IHrOrder[];
    return normalizeOrders(raw);
  }, [data]);

  const createM = useMutationQuery<ICreateOrderRequest>({
    url: ApiRoutes.CREATE_HR_ORDER,
    method: "POST",
    transformBody: ({ payload, files }) =>
      files.length > 0
        ? buildFormData(toOrderMultipartFields(payload, files))
        : payload,
    messages: {
      success: "Приказ создан",
      invalidate: [ApiRoutes.GET_HR_ORDERS],
    },
  });

  const urlFilters = useOrdersUrlFilters();
  const {
    searchQuery,
    statusFilter,
    selectedTypes,
    dateFrom,
    dateTo,
    executorQuery,
    ministerFilter,
  } = urlFilters;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const hasActiveFilters =
    selectedTypes.length > 0 ||
    !!dateFrom ||
    !!dateTo ||
    !!executorQuery ||
    ministerFilter !== "all";

  const statCards = useMemo(() => [
    { label: "Всего", value: orders.length, colorClass: "text-[#1E3A5F] dark:text-slate-100" },
    { label: "Утверждено", value: orders.filter((o) => o.status === "approved").length, colorClass: ORDER_STATUS_CONFIG.approved.count },
    { label: "Подписано", value: orders.filter((o) => o.status === "signed").length, colorClass: ORDER_STATUS_CONFIG.signed.count },
    { label: "На подписании", value: orders.filter((o) => o.status === "pending").length, colorClass: ORDER_STATUS_CONFIG.pending.count },
    { label: "Черновик", value: orders.filter((o) => o.status === "draft").length, colorClass: ORDER_STATUS_CONFIG.draft.count },
  ], [orders]);

  // Список не разбит на страницы: ввод не должен ждать его перерисовки.
  const deferredSearch = useDeferredValue(searchQuery);
  const deferredExecutor = useDeferredValue(executorQuery);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = deferredSearch.toLowerCase();
      const matchSearch =
        !q ||
        o.type.toLowerCase().includes(q) ||
        o.number.toLowerCase().includes(q) ||
        o.executorName.toLowerCase().includes(q);

      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const matchType = selectedTypes.length === 0 || selectedTypes.includes(o.type);

      const iso = toIsoDate(o.date);
      const matchFrom = !dateFrom || (!!iso && iso >= dateFrom);
      const matchTo = !dateTo || (!!iso && iso <= dateTo);

      const matchExecutor =
        !deferredExecutor ||
        o.executorName.toLowerCase().includes(deferredExecutor.toLowerCase());

      const matchMinister =
        ministerFilter === "all" ||
        (ministerFilter === "signed" ? o.ministerSigned : !o.ministerSigned);

      return (
        matchSearch &&
        matchStatus &&
        matchType &&
        matchFrom &&
        matchTo &&
        matchExecutor &&
        matchMinister
      );
    });
  }, [
    orders,
    deferredSearch,
    statusFilter,
    selectedTypes,
    dateFrom,
    dateTo,
    deferredExecutor,
    ministerFilter,
  ]);

  return {
    orders,
    isLoading,
    createM,
    ...urlFilters,
    filtersOpen,
    setFiltersOpen,
    hasActiveFilters,
    statCards,
    filteredOrders,
  };
};
