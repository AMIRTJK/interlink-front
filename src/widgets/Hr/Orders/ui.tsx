import { lazy, Suspense, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { If } from "@shared/ui/If";
import {
  ORDER_STATUS_LABELS,
  IOrderFormPayload,
  IOrderRecord,
  TOrderStatus,
} from "./model";
import { OrderList } from "./ui/OrderList";
import { useOrdersLogic } from "./lib";

const OrderFilters = lazy(() =>
  import("./ui/OrderFilters").then((m) => ({ default: m.OrderFilters })),
);
const OrderDetailModal = lazy(() =>
  import("./ui/OrderDetailModal").then((m) => ({ default: m.OrderDetailModal })),
);
const OrderForm = lazy(() =>
  import("./ui/OrderForm").then((m) => ({ default: m.OrderForm })),
);

export const OrdersWidget = () => {
  const {
    orders,
    isLoading,
    createM,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedTypes,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    executorQuery,
    setExecutorQuery,
    ministerFilter,
    setMinisterFilter,
    filtersOpen,
    setFiltersOpen,
    hasActiveFilters,
    statCards,
    filteredOrders,
    handleResetFilters,
    setSelectedTypes,
  } = useOrdersLogic();

  const [selectedExtOrder, setSelectedExtOrder] = useState<IOrderRecord | null>(null);
  const [editingOrder, setEditingOrder] = useState<IOrderRecord | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  const onSave = (payload: IOrderFormPayload) => {
    createM.mutate(payload, {
      onSuccess: () => {
        setNewOrderOpen(false);
        setEditingOrder(null);
      },
    });
  };

  return (
    <div className="flex-1 overflow-auto bg-slate-50/50 p-6 min-h-0 dark:bg-th-base/50">
      <div className="w-full space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {statCards.map((card) => (
            <div key={card.label} className="ui-glass rounded-2xl px-5 py-4 bg-white border border-slate-100 dark:bg-th-raised dark:border-th-high">
              <p className={`text-[28px] font-bold leading-none tabular-nums ${card.colorClass}`}>
                {card.value}
              </p>
              <p className="text-xs mt-2 text-slate-500 dark:text-slate-400">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setStatusFilter("Все")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border border-transparent cursor-pointer ${
                statusFilter === "Все"
                  ? "bg-[#1E3A5F] dark:bg-th-accent-600 text-white"
                  : "text-slate-500 hover:bg-slate-100 hover:text-[#1E3A5F] dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-slate-100"
              }`}
            >
              Все
            </button>
            {(["draft", "pending", "signed", "approved"] as TOrderStatus[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border border-transparent cursor-pointer ${
                  statusFilter === s
                    ? "bg-[#1E3A5F] dark:bg-th-accent-600 text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-[#1E3A5F] dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-slate-100"
                }`}
              >
                {ORDER_STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Поиск по приказам..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm bg-white border-slate-200 text-gray-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/10 focus:border-[#1E3A5F] transition-all dark:bg-th-raised dark:border-th-high dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:ring-th-accent-500/20 dark:focus:border-th-accent-500"
              />
            </div>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`relative flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                filtersOpen || hasActiveFilters
                  ? "bg-[#1E3A5F]/5 border-[#1E3A5F]/30 text-[#1E3A5F] dark:bg-th-accent-900/30 dark:border-th-accent-500/40 dark:text-th-accent-300"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high"
              }`}
            >
              <SlidersHorizontal size={15} />
              <span>Фильтры</span>
              <If is={hasActiveFilters}>
                <span className="w-2 h-2 rounded-full bg-th-accent-500 shrink-0 ml-1" />
              </If>
            </button>
            <button
              onClick={() => {
                setEditingOrder(null);
                setNewOrderOpen(true);
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-th-accent-600 text-white text-sm font-semibold transition-colors shadow-lg shadow-th-accent-900/30 cursor-pointer shrink-0"
            >
              <Plus size={16} />
              <span>Добавить</span>
            </button>
          </div>

          <AnimatePresence>
            <If is={filtersOpen}>
              <Suspense fallback={null}>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <OrderFilters
                    selectedTypes={selectedTypes}
                    onTypesChange={setSelectedTypes}
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    onDateFrom={setDateFrom}
                    onDateTo={setDateTo}
                    executorQuery={executorQuery}
                    onExecutorQuery={setExecutorQuery}
                    ministerFilter={ministerFilter}
                    onMinisterFilter={setMinisterFilter}
                    onReset={handleResetFilters}
                  />
                </motion.div>
              </Suspense>
            </If>
          </AnimatePresence>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-slate-400">Загрузка приказов...</div>
        ) : (
          <OrderList
            orders={filteredOrders}
            onOrderClick={setSelectedExtOrder}
          />
        )}
      </div>

      <AnimatePresence>
        <If is={!!selectedExtOrder}>
          <Suspense key="ext-order-detail-modal" fallback={null}>
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-50"
            >
              <OrderDetailModal
                record={selectedExtOrder!}
                onClose={() => setSelectedExtOrder(null)}
                onEdit={() => {
                  setEditingOrder(selectedExtOrder);
                  setSelectedExtOrder(null);
                  setNewOrderOpen(true);
                }}
              />
            </motion.div>
          </Suspense>
        </If>

        <If is={newOrderOpen}>
          <Suspense key="new-order-form" fallback={null}>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-[200]"
            >
              <OrderForm
                initialRecord={editingOrder}
                orderCounter={orders.length + 1}
                title={editingOrder ? `Приказ №${editingOrder.number}` : "Новый приказ"}
                onClose={() => {
                  setNewOrderOpen(false);
                  setEditingOrder(null);
                }}
                onSave={onSave}
              />
            </motion.div>
          </Suspense>
        </If>
      </AnimatePresence>
    </div>
  );
};
