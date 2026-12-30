import { useStorageRunner } from "../../Documents/api/useStorageRunner";
import { useHrSettingsStorage } from "../../Settings/storage";
import type { IOrderChange } from "../model";
import { ORDERS_KEY_ROOT } from "../ordersStore";
import * as storage from "../storage";

/** При ошибке сами показывают тост и отклоняют промис: вызывающий обязан его поймать. */
export const useOrderMutations = () => {
  const { run, author, isPending } = useStorageRunner(ORDERS_KEY_ROOT);
  const { rules } = useHrSettingsStorage();
  return {
    isPending,
    /** `batchId` — один на всё окно: повтор вернёт уже созданные приказы. */
    createOrders: (batchId: string, items: storage.TNewOrder[]) =>
      run(() => storage.createOrders(batchId, items, rules.orderFormat, author)),
    markApplied: (id: string, changes: IOrderChange[]) =>
      run(() => storage.markApplied(id, { at: new Date().toISOString(), author, changes }), id),
    removeOrder: (id: string) => run(() => storage.ordersRepository.remove(id), id),
  };
};
