import { useRef } from "react";
import { EmptyState } from "@shared/ui";
import { A4Preview } from "../../A4Editor/A4Preview";
import { HrDialog } from "../../common";
import { EMPTY_CONTENT } from "../../Documents/document/model";
import { useDocumentRequisites } from "../../Documents/document/sheet/useDocumentRequisites";
import { StatusChip } from "../../Documents/document/ui/StatusChip";
import { SheetStoreContext } from "../../Documents/store";
import { formatDay } from "../../EmployeePage/documentModel";
import { RequisitesContext } from "../../Settings/organization/requisitesContext";
import { useHrSettingsStorage } from "../../Settings/storage";
import { useLocalOrder } from "../api";
import { formatOrderNumber, getSignature } from "../lib";
import type { ILocalOrder, IOrderItem } from "../model";
import { ORDERS_STORE } from "../ordersStore";
import { QuickViewActions } from "./QuickViewActions";
import { QuickViewFacts } from "./QuickViewFacts";
import { usePreviewZoom } from "./usePreviewZoom";
import { ZoomControls } from "./ZoomControls";

interface IProps {
  order: IOrderItem;
  onClose: () => void;
}

interface ILocalProps {
  order: ILocalOrder;
  onClose: () => void;
}

const LocalQuickView = ({ order: initialOrder, onClose }: ILocalProps) => {
  const previewRef = useRef<{ print: () => void }>(null);
  const { data } = useLocalOrder(initialOrder.id);
  const order = data ?? initialOrder;
  const isRemoved = data === null;

  const { blanks, organization } = useHrSettingsStorage();
  const { requisites } = useDocumentRequisites(order.organizationId, organization);
  const { scrollRef, scale, zoomOut, zoomIn } = usePreviewZoom();

  const content = order.content ?? EMPTY_CONTENT;
  // Подписанный лист показываем с тем бланком, с которым его подписали.
  const blank = getSignature(order)
    ? order.blankSnapshot
    : (blanks.find(({ id }) => id === content.blankId) ?? null);
  const details = [formatOrderNumber(order.number), order.employeeName, formatDay(order.orderDate)];

  return (
    <HrDialog
      label={`Быстрый просмотр: ${order.title}`}
      onClose={onClose}
      className="h-[calc(100dvh-2rem)] max-w-[920px]"
    >
      <header className="shrink-0 border-b border-zinc-200 py-4 pl-4 pr-14 sm:pl-5 dark:border-th-high">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-th-accent-700 dark:text-th-accent-400">
          Быстрый просмотр · A4
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="line-clamp-2 min-w-0 wrap-anywhere text-lg font-semibold leading-snug sm:text-xl">
            {order.title}
          </h2>
          <StatusChip status={order.status ?? "draft"} />
        </div>
        <p className="mt-1 line-clamp-2 wrap-anywhere text-[13px] text-slate-600 dark:text-slate-300">
          {details.filter(Boolean).join(" · ")}
        </p>
      </header>

      {!isRemoved && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-zinc-200 px-3 py-2.5 sm:px-5 dark:border-th-high">
          <div className="mr-auto">
            <ZoomControls scale={scale} onZoomOut={zoomOut} onZoomIn={zoomIn} />
          </div>
          <QuickViewActions order={order} onPrint={() => previewRef.current?.print()} />
        </div>
      )}

      {/* Контейнер задаёт сведениям ширину окна: увеличенный лист их не растягивает. */}
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label="Лист приказа"
        className="@container min-h-0 flex-1 overflow-auto overscroll-contain bg-slate-500/5 -outline-offset-2 outline-th-accent-500 [scrollbar-gutter:stable] focus-visible:outline-2 dark:bg-th-deep/40"
      >
        {isRemoved ? (
          <EmptyState
            title="Приказа больше нет"
            description="Его удалили, пока было открыто окно. Закройте просмотр и выберите другой приказ."
          />
        ) : (
          <div className="w-max min-w-full">
            <div className="sticky left-0 w-[100cqw] px-3 pt-4 sm:px-5">
              <QuickViewFacts order={order} />
            </div>
            <RequisitesContext value={order.requisitesSnapshot ?? requisites}>
              <A4Preview
                // Лист читает текст один раз: правка в другой вкладке открывает его заново.
                key={order.revision}
                ref={previewRef}
                content={content}
                blank={blank}
                scale={scale}
              />
            </RequisitesContext>
          </div>
        )}
      </div>
    </HrDialog>
  );
};

/** Лист приказа без перехода в редактор. Приказ сервера открывает `OrderDetailModal`. */
export const QuickViewDialog = ({ order, onClose }: IProps) =>
  order.local && (
    <SheetStoreContext value={ORDERS_STORE}>
      <LocalQuickView order={order.local} onClose={onClose} />
    </SheetStoreContext>
  );
