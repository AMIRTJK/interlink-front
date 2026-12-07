import type { ReactNode } from "react";
import { Modal } from "antd";
import { Calendar, FileText } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import { RegistryItem, priorityConfig } from "./incomingViewModel";

interface IProps {
  open: boolean;
  onClose: () => void;
  item: RegistryItem;
  senderName: string;
  senderInitials: string;
  inboundNumber: string;
  formattedSentDate: string;
  ccRecipientsList: string;
}

const DEFAULT_PRIORITY = "low";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5 min-w-0">
    <span className="text-xs text-slate-400 dark:text-slate-500">{label}</span>
    {children}
  </div>
);

export const LetterDetailsModal = ({
  open,
  onClose,
  item,
  senderName,
  senderInitials,
  inboundNumber,
  formattedSentDate,
  ccRecipientsList,
}: IProps) => {
  const photoUrl = item.creator?.photo_url;
  const priority = priorityConfig[item.priority || DEFAULT_PRIORITY];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={520}
      destroyOnHidden
      title="Детали письма"
    >
      <div className="flex flex-col gap-5 pt-3">
        <div className="flex items-center gap-4">
          <If is={!!photoUrl}>
            <img
              src={photoUrl || undefined}
              alt={senderName}
              width={88}
              height={88}
              loading="lazy"
              className="w-[88px] h-[88px] rounded-full object-cover flex-shrink-0"
            />
          </If>
          <If is={!photoUrl}>
            <div className="w-[88px] h-[88px] rounded-full bg-th-accent-100 text-th-accent-600 border border-th-accent-200 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50 flex items-center justify-center text-2xl font-bold flex-shrink-0">
              {senderInitials}
            </div>
          </If>
          <Field label="Отправитель">
            <p className="text-lg font-medium text-slate-700 dark:text-slate-100 leading-snug m-0">
              {senderName}
            </p>
          </Field>
        </div>

        <Field label="Тема">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-snug m-0">
            {item.subject || "Без темы"}
          </p>
        </Field>

        <Field label="Копия">
          <p className={cn("text-base m-0", ccRecipientsList ? "text-slate-700 dark:text-slate-300" : "text-slate-400 dark:text-slate-500")}>
            {ccRecipientsList || "Не указано"}
          </p>
        </Field>

        <Field label="Номер (вх.)">
          <span className="w-fit px-3 py-1 rounded-lg bg-slate-50 dark:bg-th-high/50 text-slate-700 dark:text-slate-300 text-sm">
            {inboundNumber}
          </span>
        </Field>

        <Field label="Дата">
          <span className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-300">
            <Calendar size={15} className="text-slate-400" />
            {formattedSentDate}
          </span>
        </Field>

        <Field label="Приоритет">
          <span
            className={cn(
              "w-fit px-3 py-1 rounded-full text-sm font-medium border",
              priority?.className || "bg-slate-50! text-slate-600! border-slate-200! dark:bg-th-base! dark:text-slate-300! dark:border-th-high!",
            )}
          >
            {priority?.label || "Низкая важность"}
          </span>
        </Field>

        <Field label="Тип документа">
          <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-th-accent-50 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400 text-sm font-medium">
            <FileText size={14} />
            Внутренний
          </span>
        </Field>
      </div>
    </Modal>
  );
};
