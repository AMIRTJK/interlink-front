import { useId, useState, type ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import { LoaderCircle, UserRoundCheck } from "lucide-react";
import { cn } from "@shared/lib";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import type { ILocalOrder, TOrderChangeField } from "../model";
import { AppliedInfo } from "./AppliedInfo";
import { ApplyDialog } from "./ApplyDialog";
import { APPLY_RULES, DISMISSAL_TYPE_ID } from "./model";
import { useApplyOrder } from "./useApplyOrder";

const TEXT_CLASS = "text-xs leading-5 text-slate-600 dark:text-slate-300";

const Block = ({ children }: { children: ReactNode }) => {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 space-y-2 rounded-2xl border border-zinc-200 p-3 dark:border-th-high"
    >
      <h3
        id={id}
        className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
      >
        Карточка сотрудника
      </h3>
      {children}
    </section>
  );
};

interface IApplyBlockProps {
  order: ILocalOrder;
  fields: readonly TOrderChangeField[];
}

const ApplyBlock = ({ order, fields }: IApplyBlockProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isBusy, unmarked, apply, mark } = useApplyOrder(order);
  const spinner = (
    <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />
  );

  return (
    <Block>
      {unmarked ? (
        <>
          <p role="alert" className="text-xs leading-5 text-rose-700 dark:text-rose-300">
            Карточка сотрудника уже изменена, но отметка в приказе не записалась. Повторите только
            отметку: карточка больше не изменится.
          </p>
          <button
            type="button"
            onClick={() => void mark(unmarked)}
            disabled={isBusy}
            className={cn(SECONDARY_BUTTON_CLASS, "h-9 w-full text-[13px] disabled:opacity-50")}
          >
            {isBusy && spinner} Повторить отметку
          </button>
        </>
      ) : (
        <>
          <p className={TEXT_CLASS}>Приказ подписан, но в карточку сотрудника ещё не внесён.</p>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            disabled={isBusy}
            className={cn(PRIMARY_BUTTON_CLASS, "w-full")}
          >
            {isBusy ? spinner : <UserRoundCheck size={15} aria-hidden />}
            {isBusy ? "Применяем…" : "Применить к карточке"}
          </button>
        </>
      )}
      <AnimatePresence>
        {isOpen && (
          <ApplyDialog
            key="apply"
            order={order}
            fields={fields}
            isBusy={isBusy}
            onApply={apply}
            onMark={mark}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </Block>
  );
};

/** Внесение подписанного приказа в карточку сотрудника. */
export const ApplySection = ({ order }: { order: ILocalOrder }) => {
  const { status, application, typeId } = order;
  if (application) {
    return (
      <Block>
        <AppliedInfo application={application} isCancelled={status === "cancelled"} />
      </Block>
    );
  }
  if (status !== "signed") return null;
  if (typeId === DISMISSAL_TYPE_ID) {
    return (
      <Block>
        <p className={TEXT_CLASS}>
          Увольнение портал по приказу не проводит: порядок ещё согласуется. Карточка сотрудника не
          изменится.
        </p>
      </Block>
    );
  }
  const rule = APPLY_RULES[typeId];
  return rule ? <ApplyBlock key={order.id} order={order} fields={rule.fields} /> : null;
};
