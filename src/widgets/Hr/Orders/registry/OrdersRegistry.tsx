import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { EmptyState } from "@shared/ui";
import { COMMON_TEXTS } from "@shared/config";
import { pickUrlOption } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { NoBackendNote } from "../../common";
import { EmployeesPagination } from "../../Employees/EmployeesPagination";
import { SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import { useOrderMutations, useOrders } from "../api";
import { formatOrdersCount, getLocalOrderKey, getOrderPath } from "../lib";
import type { ILocalOrder } from "../model";
import { buildFilterOptions, getValues, hasFilters, putNewFirst, selectOrders } from "./lib";
import {
  ALL,
  type IOrderFilters,
  ORDER_PAGE_SIZE_OPTIONS,
  type TRegistryDialog,
} from "./model";
import { IncompleteNote } from "./ui/IncompleteNote";
import { OrdersList } from "./ui/OrdersList";
import { RegistryDialogs } from "./ui/RegistryDialogs";
import { RegistryHeading } from "./ui/RegistryHeading";
import { RegistrySkeleton } from "./ui/RegistrySkeleton";
import { RegistryToolbar } from "./ui/RegistryToolbar";
import { useRegistryUrlState } from "./useRegistryUrlState";
import "./registry.css";

/** Реестр кадровых приказов: сервера и созданных на портале. */
export const OrdersRegistry = () => {
  const navigate = useNavigate();
  const { search: listSearch } = useLocation();
  const listTopRef = useRef<HTMLDivElement>(null);
  const url = useRegistryUrlState();
  const { orders, types, ...store } = useOrders();
  const { removeOrder } = useOrderMutations();
  const [dialog, setDialog] = useState<TRegistryDialog | null>(null);
  const [newKeys, setNewKeys] = useState<string[]>([]);

  // Скелетон — только до первого ответа: повторная загрузка после отказа сервера
  // не должна прятать приказы, которые уже показаны.
  const [hasAnswer, setHasAnswer] = useState(false);
  if (!store.isLoading && !hasAnswer) setHasAnswer(true);

  const isRetrying = store.isLoading && hasAnswer;
  const isIncomplete = store.isServerError || store.isLocalError || isRetrying;
  const isLoading = store.isLoading && (!hasAnswer || orders.length === 0);
  const isFailed = !isLoading && isIncomplete && orders.length === 0;
  const isReady = !isLoading && !isFailed;

  const options = buildFilterOptions(types, orders);
  // Последний приказ отдела могли удалить: тогда показываем все.
  const filters: IOrderFilters = {
    ...url.filters,
    type: pickUrlOption(url.filters.type, getValues(options.types), ALL),
    department: pickUrlOption(url.filters.department, getValues(options.departments), ALL),
  };
  const isSelection = url.search !== "" || hasFilters(filters);
  const selectedOrders = isSelection
    ? selectOrders(orders, filters, url.search)
    : putNewFirst(orders, newKeys);

  const totalPages = Math.max(1, Math.ceil(selectedOrders.length / url.pageSize));
  const page = Math.min(url.page, totalPages);
  const pageOrders = selectedOrders.slice((page - 1) * url.pageSize, page * url.pageSize);

  const handleClose = () => setDialog(null);

  const handlePage = (next: number) => {
    url.setPage(next);
    listTopRef.current?.scrollIntoView({ block: "start" });
  };

  const handleCreated = (created: ILocalOrder[]) => {
    handleClose();
    const [first, ...rest] = created;
    if (!first) return;
    if (rest.length === 0) {
      navigate(getOrderPath(getLocalOrderKey(first.id)), { state: { listSearch } });
      return;
    }
    setNewKeys(created.map(({ id }) => getLocalOrderKey(id)));
    // Прежний отбор мог бы спрятать новые приказы.
    url.resetSelection();
    toast.success(`Создано: ${formatOrdersCount(created.length)}`);
  };

  const handleRemove = async (id: string) => {
    handleClose();
    try {
      await removeOrder(id);
      toast.success("Черновик приказа удалён");
    } catch {
      // Причину уже показал тост мутации.
    }
  };

  const renderList = () => {
    if (isLoading) return <RegistrySkeleton view={url.view} />;
    if (isFailed) {
      return (
        <EmptyState
          title="Не удалось загрузить приказы"
          description="Проверьте соединение и попробуйте ещё раз."
          actionText={COMMON_TEXTS.retry}
          onAction={() => void store.refetch()}
        />
      );
    }
    if (orders.length === 0) {
      return (
        <EmptyState
          title="Приказов пока нет"
          description="Создайте первый приказ — текст по выбранному виду подготовит портал."
          actionText="Создать приказ"
          onAction={() => setDialog({ kind: "create" })}
        />
      );
    }
    if (selectedOrders.length === 0) {
      return (
        <EmptyState
          title="Ничего не найдено"
          description="Под поиск и фильтры не подходит ни один приказ."
          actionText="Сбросить отбор"
          onAction={url.resetSelection}
        />
      );
    }
    return (
      <OrdersList
        view={url.view}
        orders={pageOrders}
        types={types}
        newKeys={newKeys}
        listSearch={listSearch}
        onView={({ key }) => setDialog({ kind: "view", key })}
        onRemove={({ key }) => setDialog({ kind: "remove", key })}
      />
    );
  };

  return (
    <div className="space-y-4">
      <RegistryToolbar
        options={options}
        filters={filters}
        onFilters={url.setFilters}
        onResetFilters={url.resetFilters}
        search={url.searchText}
        onSearch={url.setSearchText}
        view={url.view}
        onView={url.setView}
        onCreate={() => setDialog({ kind: "create" })}
        onOpenAnalytics={() => {
          if (isReady) setDialog({ kind: "analytics" });
        }}
      />

      <div
        ref={listTopRef}
        className="scroll-mt-24 space-y-3 border-t border-zinc-200 pt-4 dark:border-th-high/60"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <NoBackendNote className="min-w-0 flex-1 basis-80">
            Приказы, созданные на портале, хранятся только в этом браузере: другим пользователям они
            не видны.
          </NoBackendNote>
          {!isLoading && (
            <button
              type="button"
              onClick={() => setDialog({ kind: "serverForm" })}
              className={SECONDARY_BUTTON_CLASS}
            >
              Создать сразу на сервере
            </button>
          )}
        </div>
        {isReady && isIncomplete && (
          <IncompleteNote
            isLocalError={store.isLocalError}
            isRetrying={isRetrying}
            onRetry={() => void store.refetch()}
          />
        )}
        <RegistryHeading
          count={isReady ? selectedOrders.length : null}
          total={orders.length}
          options={options}
          filters={filters}
          search={url.search}
          onFilters={url.setFilters}
          onClearSearch={url.clearSearch}
          onReset={url.resetSelection}
        />
      </div>

      {renderList()}

      {isReady && selectedOrders.length > 0 && (
        <EmployeesPagination
          total={selectedOrders.length}
          page={page}
          totalPages={totalPages}
          pageSize={url.pageSize}
          pageSizeOptions={ORDER_PAGE_SIZE_OPTIONS}
          onPage={handlePage}
          onPageSize={url.setPageSize}
        />
      )}

      <RegistryDialogs
        dialog={dialog}
        orders={orders}
        selectedOrders={selectedOrders}
        isSelection={isSelection}
        isIncomplete={isIncomplete}
        onClose={handleClose}
        onCreated={handleCreated}
        onRemove={(id) => void handleRemove(id)}
      />
    </div>
  );
};
