import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { HrDialog, NoBackendNote } from "../../common";
import { useRegistryEmployees } from "../../Documents/api";
import { ConfirmDialog } from "../../Settings/common";
import { useHrSettingsStorage } from "../../Settings/storage";
import { useOrderTypes } from "../api";
import type { ILocalOrder } from "../model";
import { DialogFooter } from "./DialogFooter";
import { EmployeePicker } from "./EmployeePicker";
import { MissingOrderFields } from "./MissingOrderFields";
import { OrderFields } from "./OrderFields";
import { OrderTypeNav } from "./OrderTypeNav";
import { SECTION_TITLE_CLASS } from "./styles";
import { useCreateOrders } from "./useCreateOrders";
import { useEmployeePicker } from "./useEmployeePicker";
import { useOrderDraft } from "./useOrderDraft";
import { useOrderRequisites } from "./useOrderRequisites";

interface IProps {
  onClose: () => void;
  onCreated: (orders: ILocalOrder[]) => void;
}

/** Создание приказа одному сотруднику или отдельных приказов группе. */
export const CreateOrderDialog = ({ onClose, onCreated }: IProps) => {
  const types = useOrderTypes();
  const { blanks, organization } = useHrSettingsStorage();
  const { employees, isLoading, isError, refetch } = useRegistryEmployees();
  const { draft, change, type, title, batchId, markFailed, isDateValid, isDirty } = useOrderDraft(
    types,
    blanks,
  );
  const picker = useEmployeePicker({
    employees,
    selectedIds: draft.employeeIds,
    onChange: (employeeIds) => change({ employeeIds }),
  });
  const { selected } = picker;
  const requisites = useOrderRequisites(selected, organization);
  const { create, isPending } = useCreateOrders(requisites.load);
  const [isCreated, setIsCreated] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  // Пока окно закрывается, кнопка ещё на экране: второй раз создать нельзя.
  const isLocked = isPending || isCreated;
  const { orderDate, basis, blankId } = draft;

  const getIssue = () => {
    if (!type) return "Выберите вид приказа.";
    if (selected.length === 0) return "Выберите хотя бы одного сотрудника.";
    if (!title.trim()) return "Укажите название приказа.";
    if (!isDateValid) return "Укажите дату приказа.";
    return "";
  };

  const handleClose = () => {
    if (isPending) return;
    if (isDirty && !isCreated) setIsLeaving(true);
    else onClose();
  };

  const handleLeave = () => {
    setIsLeaving(false);
    onClose();
  };

  const handleCreate = () => {
    if (!type) return;
    void create({ batchId, type, title, orderDate, basis, blankId, employees: selected }).then(
      (orders) => {
        setIsCreated(true);
        onCreated(orders);
      },
      // Причину показал тост, введённое остаётся для повтора.
      markFailed,
    );
  };

  return (
    <>
      <HrDialog
        label="Создание приказа"
        onClose={handleClose}
        className="h-[840px] max-w-[880px]"
      >
        <header className="shrink-0 border-b border-zinc-200 bg-gradient-to-br from-th-accent-100/80 to-transparent py-4 pl-4 pr-14 sm:pl-6 dark:border-th-high dark:from-th-accent-950/60">
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl dark:text-slate-100">
            Создание приказа
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 [@media(max-height:560px)]:hidden">
            Выберите вид и сотрудников. Номер будет выдан при создании.
          </p>
        </header>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <OrderTypeNav
            types={types}
            value={draft.typeId}
            isDisabled={isLocked}
            onChange={(typeId) =>
              // Стёртое название новый вид заполняет заново.
              change({ typeId, customTitle: draft.customTitle?.trim() ? draft.customTitle : null })
            }
          />
          <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
            <h3 className={`${SECTION_TITLE_CLASS} max-md:sr-only`}>02 · Сведения приказа</h3>
            <EmployeePicker
              picker={picker}
              isLoading={isLoading}
              isError={isError}
              isDisabled={isLocked}
              onRetry={() => void refetch()}
            />
            <OrderFields
              draft={draft}
              title={title}
              defaultTitle={type?.title ?? ""}
              isDateValid={isDateValid}
              blanks={blanks}
              isDisabled={isLocked}
              onChange={change}
            />
            {type && !requisites.isPending && (
              <MissingOrderFields
                type={type}
                employees={selected}
                fields={{ title, orderDate, basis }}
                getRequisites={requisites.getRequisites}
                isRequisitesError={requisites.isError}
              />
            )}
            <p className="rounded-xl bg-th-accent-100/60 px-3 py-2 text-xs leading-5 text-slate-700 dark:bg-th-accent-900/30 dark:text-slate-300">
              Текст заполнится данными сотрудника. Это рабочая заготовка: проверьте формулировки.
              Создание приказа не меняет должность или статус сотрудника.
            </p>
            <NoBackendNote>
              Приказы и их номера сохранятся только в этом браузере, другим пользователям они не
              видны.
            </NoBackendNote>
          </div>
        </div>

        <DialogFooter
          selectedCount={selected.length}
          issue={getIssue()}
          isPending={isLocked}
          onCancel={handleClose}
          onCreate={handleCreate}
        />
      </HrDialog>

      <AnimatePresence>
        {isLeaving && (
          <ConfirmDialog
            key="leave"
            title="Закрыть без создания?"
            text="Выбранные сотрудники и введённые сведения пропадут."
            confirmText="Закрыть"
            cancelText="Остаться"
            onConfirm={handleLeave}
            onClose={() => setIsLeaving(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
