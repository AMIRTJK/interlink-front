import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Form } from "antd";
import { FilterType, useFilterValues } from "../FiltersContainer";
import { useDynamicSearchParams, useGetQuery, sortCorrespondenceById } from "@shared/lib";
import { transformFilterValues } from "./lib";
import { DEFAULT_PAGE_SIZE, NUMERIC_FIELDS, IProps } from "./model";

const defaultGetItemsFromResponse = (response: unknown) => {
  const data = (response as { data?: unknown } | undefined)?.data;
  if (!data) return [];
  if (Array.isArray(data)) return data;
  const nested = data as { data?: unknown[]; items?: unknown[] };
  return nested.data ?? nested.items ?? [];
};

interface IPagedResponse {
  data?: { total?: number; meta?: { total?: number } | null } | null;
}

export function useUniversalTableState<RecordType, ResponseType>(
  props: IProps<RecordType, ResponseType>
) {
  const {
    columns,
    url,
    queryParams,
    filters,
    dataSource,
    idColumnHidden,
    direction = 0,
    autoFilter = true,
  } = props;

  const { params: searchParams, setParams } = useDynamicSearchParams();
  const [form] = Form.useForm();

  const getItemsFromResponse =
    props.getItemsFromResponse ?? defaultGetItemsFromResponse;

  const [activeFilters, setActiveFilters] = useState<Record<string, unknown>>({});

  const page = searchParams.page;
  const perPage = searchParams.per_page;
  const currentFilterSource = autoFilter ? searchParams : activeFilters;

  const filterValues = useFilterValues(
    currentFilterSource ?? {},
    filters ?? []
  );

  const transformedFilters = useMemo(() => {
    return transformFilterValues(filterValues, filters ?? []);
  }, [filterValues, filters]);

  const params = useMemo(() => {
    const baseParams = { ...queryParams };
    const currentFilters = autoFilter ? searchParams : transformedFilters;

    const rawParams: Record<string, unknown> = {
      ...baseParams,
      ...currentFilters,
      sort: queryParams?.sort || "id",
      dir: direction === 1 ? "desc" : "asc",
      page: Number(page) || 1,
      per_page: Number(perPage) || DEFAULT_PAGE_SIZE,
    };

    const cleanParams: Record<string, unknown> = {};

    Object.entries(rawParams).forEach(([key, value]) => {
      const filterConfig = filters?.find((f) => f.name === key);
      if (
        filterConfig &&
        filterConfig.type === FilterType.DATE &&
        filterConfig.rangeNames
      ) {
        return;
      }

      if (key === "defaultFolder") return;
      if (value === undefined || value === null || value === "") return;

      if (NUMERIC_FIELDS.includes(key)) {
        const num = Number(value);
        if (!isNaN(num)) cleanParams[key] = num;
        return;
      }

      cleanParams[key] = value;
    });

    return cleanParams;
  }, [
    queryParams,
    searchParams,
    transformedFilters,
    autoFilter,
    page,
    perPage,
    direction,
    filters,
  ]);

  const { data, isPending, refetch, mainQuery } = useGetQuery({
    url,
    params,
    options: { enabled: Boolean(url), keepPreviousData: true },
  });

  // При листании и поиске прежние строки остаются на экране до ответа, а поля
  // фильтров не теряют фокус. Другая вкладка или другой реестр — другой набор
  // данных: его чужими строками не подменяем, показываем скелетон.
  const { isPreviousData } = mainQuery;
  const scope = JSON.stringify([url, queryParams]);
  const [loadedScope, setLoadedScope] = useState<string | null>(null);
  if (data && !isPreviousData && loadedScope !== scope) setLoadedScope(scope);
  const isForeignData = isPreviousData && loadedScope !== scope;

  useEffect(() => {
    const handleMove = () => refetch();
    window.addEventListener("correspondence-moved", handleMove);
    return () => window.removeEventListener("correspondence-moved", handleMove);
  }, [refetch]);

  const columnsWithNumbers = useMemo(() => {
    return idColumnHidden
      ? [...columns]
      : [
          {
            title: "ID",
            dataIndex: "id",
            key: "id",
            render: (_: unknown, record: RecordType) =>
              (record as { id?: ReactNode }).id,
          },
          ...columns,
        ];
  }, [columns, idColumnHidden]);

  const handleSearch = (values: Record<string, unknown>) => {
    const transformed = transformFilterValues(values, filters ?? []);
    if (autoFilter) {
      Object.entries(transformed).forEach(([key, value]) =>
        setParams(key, value)
      );
    } else {
      setActiveFilters(transformed);
    }
    setParams("page", 1);
  };

  const handleReset = () => {
    form.resetFields();
    if (autoFilter) {
      filters?.forEach((f) => {
        if (f.type === FilterType.DATE && f.rangeNames) {
          setParams(f.rangeNames[0], undefined);
          setParams(f.rangeNames[1], undefined);
        }
        setParams(f.name, undefined);
      });
    } else {
      setActiveFilters({});
    }
    setParams("page", 1);
  };

  useEffect(() => {
    if (!perPage) setParams("per_page", DEFAULT_PAGE_SIZE);
    if (!page) setParams("page", 1);
  }, [page, perPage, setParams]);

  const filtersSnapshot = useMemo(
    () => JSON.stringify(transformedFilters),
    [transformedFilters]
  );

  const prevFiltersSnapshotRef = useRef(filtersSnapshot);

  useEffect(() => {
    if (prevFiltersSnapshotRef.current === filtersSnapshot) return;
    prevFiltersSnapshotRef.current = filtersSnapshot;
    if (autoFilter && page !== undefined && Number(page) !== 1) {
      setParams("page", 1);
    }
  }, [filtersSnapshot, autoFilter, page, setParams]);

  const tableData = useMemo(() => {
    const rawTableData =
      dataSource ??
      getItemsFromResponse(data as ResponseType) ??
      [];
    return sortCorrespondenceById(rawTableData) as RecordType[];
  }, [dataSource, data, getItemsFromResponse]);

  const paged = data as IPagedResponse | undefined;
  const total = paged?.data?.meta?.total || paged?.data?.total || 0;

  return {
    form,
    page: Number(page) || 1,
    perPage: Number(perPage) || DEFAULT_PAGE_SIZE,
    isPending: isPending || isForeignData,
    isRefreshing: isPreviousData,
    columnsWithNumbers,
    handleSearch,
    handleReset,
    tableData,
    total,
    setParams,
  };
}
