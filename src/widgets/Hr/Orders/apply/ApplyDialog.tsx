import { useState } from "react";
import dayjs from "dayjs";
import { TriangleAlert, UserRoundCheck } from "lucide-react";
import { cn } from "@shared/lib";
import { ActionDialog } from "../../Documents/document/ui/ActionDialog";
import { formatDay } from "../../EmployeePage/documentModel";
import { SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import type { ILocalOrder, IOrderChange, TOrderChangeField } from "../model";
import { ChangeList } from "./ChangeList";
import { DepartmentField } from "./DepartmentField";
import { buildCardPayload, buildRows, getTargetCard, resolveDraft } from "./lib";
import { EMPTY_DRAFT, type IApplyDraft } from "./model";
import { PositionField } from "./PositionField";
import type { IApplyPlan } from "./useApplyOrder";
import { useDepartments } from "./useDepartments";
import { useEmployeeCard } from "./useEmployeeCard";

interface IProps {
  order: ILocalOrder;
  fields: readonly TOrderChangeField[];
  isBusy: boolean;
  onApply: (plan: IApplyPlan) => Promise<boolean>;
  onMark: (changes: IOrderChange[]) => Promise<boolean>;
  onClose: () => void;
}

const TEXT_CLASS = "text-xs leading-5 text-slate-600 dark:text-slate-300";
const DAY_FORMAT = "YYYY-MM-DD";

export const ApplyDialog = ({ order, fields, isBusy, onApply, onMark, onClose }: IProps) => {
  const [draft, setDraft] = useState<IApplyDraft>(EMPTY_DRAFT);
  const { card, isLoading, refetch, checkCard, isCardUpdated } = useEmployeeCard(order.employeeId);
  const hasDepartment = fields.includes("department");
  const hasPosition = fields.includes("position");
  const request = useDepartments(card?.organizationId, hasDepartment);

  // Текущее подразделение сервер мог и не прислать в списке.
  const current = card?.departments ?? [];
  const options = [
    ...current.filter(({ id }) => !request.departments.some((item) => item.id === id)),
    ...request.departments,
  ];
  const resolved = card && resolveDraft(order, card, draft, options);
  const target = card && resolved && getTargetCard(order, card, resolved);
  const rows = card && target ? buildRows(fields, card, target) : [];
  const changes = rows
    .filter(({ isChanged }) => isChanged)
    .map(({ field, from, to }): IOrderChange => ({ field, from, to }));
  const isPositionMissing = hasPosition && target?.position === "";
  const isFuture = order.orderDate > dayjs().format(DAY_FORMAT);
  const canChoose = hasPosition || hasDepartment;

  const patchDraft = (patch: Partial<IApplyDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleApply = async () => {
    if (!card || !target) return;
    const isApplied = await onApply({
      payload: buildCardPayload(rows, target),
      changes,
      checkCard: () => checkCard(card),
      isCardUpdated: () => isCardUpdated(target),
    });
    if (isApplied) onClose();
  };

  const handleMark = async () => {
    if (await onMark([])) onClose();
  };

  return (
    <ActionDialog
      title="Применить приказ к карточке?"
      text={`${order.employeeName}. Изменится карточка сотрудника на сервере. Отмена приказа её обратно не вернёт.`}
      confirmText="Изменить карточку"
      icon={UserRoundCheck}
      isBusy={isBusy}
      isDisabled={changes.length === 0 || isPositionMissing}
      onConfirm={() => void handleApply()}
      onClose={onClose}
    >
      {isLoading && (
        <div role="status" aria-label="Загружаем карточку сотрудника" className="space-y-3">
          <div className="h-9 animate-pulse rounded-xl bg-slate-500/15 motion-reduce:animate-none" />
          <div className="h-9 animate-pulse rounded-xl bg-slate-500/10 motion-reduce:animate-none" />
        </div>
      )}
      {!isLoading && !card && (
        <div role="alert" className="space-y-2">
          <p className={TEXT_CLASS}>
            Не удалось загрузить карточку сотрудника. Без неё применить приказ нельзя.
          </p>
          <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON_CLASS}>
            Повторить
          </button>
        </div>
      )}
      {card && resolved && (
        <div className="space-y-4">
          {isFuture && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/25 dark:text-amber-200">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />
              Дата приказа — {formatDay(order.orderDate)}, она ещё не наступила. Карточка изменится
              сразу.
            </p>
          )}
          {canChoose && (
            <fieldset disabled={isBusy} className="min-w-0 space-y-3">
              {hasPosition && (
                <PositionField
                  value={resolved.position}
                  onChange={(position) => patchDraft({ position })}
                />
              )}
              {hasDepartment && (
                <DepartmentField
                  current={current}
                  options={options}
                  replaced={resolved.replaced}
                  value={resolved.department}
                  hasOrganization={Boolean(card.organizationId)}
                  request={request}
                  onReplacedChange={(replacedId) => patchDraft({ replacedId, departmentId: null })}
                  onChange={(departmentId) => patchDraft({ departmentId })}
                />
              )}
            </fieldset>
          )}
          <div className="rounded-2xl border border-zinc-200 p-3 dark:border-th-high">
            <ChangeList changes={rows} />
          </div>
          {isPositionMissing && <p className={TEXT_CLASS}>Укажите должность.</p>}
          {changes.length === 0 && !isPositionMissing && (
            <div className="space-y-2">
              <p className={TEXT_CLASS}>
                {canChoose
                  ? "Менять пока нечего. Укажите новые значения. Если карточка уже соответствует приказу, просто отметьте его применённым."
                  : "Карточка уже соответствует приказу. Просто отметьте его применённым."}
              </p>
              <button
                type="button"
                onClick={() => void handleMark()}
                disabled={isBusy}
                className={cn(SECONDARY_BUTTON_CLASS, "disabled:cursor-default disabled:opacity-50")}
              >
                Только отметить
              </button>
            </div>
          )}
        </div>
      )}
    </ActionDialog>
  );
};
