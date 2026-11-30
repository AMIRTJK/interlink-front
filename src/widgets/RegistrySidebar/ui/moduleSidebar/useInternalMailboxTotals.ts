import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { _axios, ApiRoutes } from "@shared/api";

type TMailbox = "incoming" | "outgoing";

interface ICountSource {
  key: string;
  mailbox: TMailbox;
  url: string;
  params: Record<string, string | number>;
  // Вкладки, для которых счётчику из /counters можно верить; остальные бэкенд отдаёт нулями.
  isCounterTrusted?: boolean;
}

export interface IMailboxTotals {
  incoming?: number;
  outgoing?: number;
}

const PROBE_PER_PAGE = 1;
const TOTALS_STALE_TIME = 5000;

// Запросы и параметры совпадают со счётчиками вкладок реестра (NewRegistry):
// на открытой странице «Исходящие» кэш общий, повторных запросов нет.
const COUNT_SOURCES: ICountSource[] = [
  { key: "inbox", mailbox: "incoming", url: ApiRoutes.GET_INTERNAL_INCOMING, params: { per_page: PROBE_PER_PAGE } },
  { key: "to_approve", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_TO_APPROVE, params: { per_page: PROBE_PER_PAGE, type: "to_approve" }, isCounterTrusted: true },
  { key: "approved", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_PROCESSED, params: { per_page: PROBE_PER_PAGE, type: "approved" } },
  { key: "to_sign", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_TO_SIGN, params: { per_page: PROBE_PER_PAGE, type: "to_sign" }, isCounterTrusted: true },
  { key: "signed", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_PROCESSED, params: { per_page: PROBE_PER_PAGE, type: "signed" } },
  { key: "sent", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_OUTGOING, params: { per_page: PROBE_PER_PAGE, status: "sent" } },
  { key: "canceled", mailbox: "outgoing", url: ApiRoutes.GET_INTERNAL_REJECTED, params: { per_page: PROBE_PER_PAGE, type: "all" } },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toCount = (value: unknown): number | undefined => {
  const num = typeof value === "string" ? Number(value) : value;
  return typeof num === "number" && Number.isFinite(num) ? num : undefined;
};

// Бэкенд называет счётчики по-разному: to_approve, to_approve_total, to_approve_count.
const readCounter = (counts: Record<string, unknown>, key: string) =>
  toCount(counts[key]) ?? toCount(counts[`${key}_total`]) ?? toCount(counts[`${key}_count`]);

// Пагинация Laravel лежит то в data.meta, то в meta, то прямо в data.
const readTotal = (response: unknown): number => {
  if (!isRecord(response)) return 0;
  const data = isRecord(response.data) ? response.data : undefined;
  const meta = (data && isRecord(data.meta) && data.meta) || (isRecord(response.meta) && response.meta) || data || response;
  return toCount(meta.total) ?? 0;
};

/**
 * Общее количество писем во «Входящих» и «Исходящих» внутренней корреспонденции.
 * /counters не отдаёт итог по этим разделам, поэтому «Входящие» — total списка,
 * «Исходящие» — сумма вкладок статусов, посчитанная так же, как в реестре.
 */
export const useInternalMailboxTotals = (
  isEnabled: boolean,
  counts: Record<string, unknown>,
): IMailboxTotals => {
  const pendingSources = useMemo(
    () => COUNT_SOURCES.filter((source) => !source.isCounterTrusted || readCounter(counts, source.key) === undefined),
    [counts],
  );

  const results = useQueries({
    queries: pendingSources.map((source) => ({
      queryKey: [source.url, source.params],
      queryFn: async () => {
        const res = await _axios.get<unknown>(source.url, { params: source.params });
        return { key: source.key, total: readTotal(res.data) };
      },
      enabled: isEnabled,
      staleTime: TOTALS_STALE_TIME,
      keepPreviousData: true,
    })),
  });

  const fetched = new Map<string, number>();
  results.forEach((result) => {
    if (result.data) fetched.set(result.data.key, result.data.total);
  });

  const totals: Record<TMailbox, number | undefined> = { incoming: undefined, outgoing: undefined };
  if (isEnabled) {
    COUNT_SOURCES.forEach((source) => {
      const value = fetched.get(source.key) ?? (source.isCounterTrusted ? readCounter(counts, source.key) : undefined);
      if (value === undefined) return;
      totals[source.mailbox] = (totals[source.mailbox] ?? 0) + value;
    });
  }

  // useQueries отдаёт новый массив на каждый рендер: объект пересоздаём только
  // при смене чисел, иначе меню сайдбара пересобиралось бы постоянно.
  const { incoming, outgoing } = totals;
  return useMemo(() => ({ incoming, outgoing }), [incoming, outgoing]);
};
