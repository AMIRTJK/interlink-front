import { useRef } from "react";
import dayjs from "dayjs";
import { toast } from "@shared/lib/toast";
import { EMPTY_CONTENT } from "../../Documents/document/model";
import { createId } from "../../Settings/common/createId";
import { useOrderMutations } from "../api";
import { formatOrderNumber } from "../lib";
import type { ILocalOrder } from "../model";
import { ORDER_DATE_FORMAT } from "../orderPayload";
import { replaceHeading } from "./replaceHeading";

const HEADING_WARNING_MS = 8000;

/**
 * Новый черновик по сохранённому тексту приказа: с новым номером и сегодняшней датой,
 * без статуса, подписи, файлов и отметки о применении. `null` — не вышло, тост уже показан.
 */
export const useDuplicateOrder = () => {
  const { createOrders, isPending } = useOrderMutations();
  /** Повторный клик получает тот же приказ, а повтор после ошибки — тот же `batchId`. */
  const runningRef = useRef(new Map<string, Promise<ILocalOrder | null>>());
  const batchIdsRef = useRef(new Map<string, string>());

  const create = async (source: ILocalOrder): Promise<ILocalOrder | null> => {
    const batchId = batchIdsRef.current.get(source.id) ?? createId();
    batchIdsRef.current.set(source.id, batchId);

    const today = dayjs();
    const content = source.content ?? EMPTY_CONTENT;
    const created = await createOrders(batchId, [
      {
        typeId: source.typeId,
        typeName: source.typeName,
        title: source.title,
        employeeId: source.employeeId,
        employeeName: source.employeeName,
        position: source.position,
        department: source.department,
        organizationId: source.organizationId,
        orderDate: today.format(ORDER_DATE_FORMAT),
        basis: source.basis,
        sourceId: source.id,
        buildContent: (number) => {
          const heading = { number, date: today.format("DD.MM.YYYY") };
          return {
            ...content,
            html: replaceHeading(content.html, source.number, heading) ?? content.html,
          };
        },
      },
    ]).catch(() => null);
    const order = created?.[0];
    if (!order) return null;

    batchIdsRef.current.delete(source.id);
    toast.success(`Создан черновик ${formatOrderNumber(order.number)}`);
    if (content.html && order.content?.html === content.html) {
      toast.warning(
        "Строку «№ … от …» в тексте найти не удалось. Проверьте на листе номер и дату приказа.",
        { autoClose: HEADING_WARNING_MS },
      );
    }
    return order;
  };

  const duplicate = (order: ILocalOrder): Promise<ILocalOrder | null> => {
    const running = runningRef.current.get(order.id);
    if (running) return running;
    const next = create(order).finally(() => runningRef.current.delete(order.id));
    runningRef.current.set(order.id, next);
    return next;
  };

  return { duplicate, isPending };
};
