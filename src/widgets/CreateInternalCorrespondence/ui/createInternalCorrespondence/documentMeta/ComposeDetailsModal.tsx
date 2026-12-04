import type { ReactNode } from "react";
import { Modal } from "antd";
import { Calendar } from "lucide-react";
import { If } from "@shared/ui";

interface IProps {
  open: boolean;
  onClose: () => void;
  senderName: string;
  senderPhotoUrl?: string | null;
  regNumber?: string;
  date: string;
  /** Редактируемые реквизиты: тип, важность, получатели, тема, вложения. */
  children: ReactNode;
}

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

/**
 * «Детали письма» при создании, ответе и перенаправлении. Заменяет аккордеон
 * «Реквизиты документа»: поля те же, состояние остаётся в редакторе.
 */
export const ComposeDetailsModal = ({
  open,
  onClose,
  senderName,
  senderPhotoUrl,
  regNumber,
  date,
  children,
}: IProps) => (
  <Modal
    open={open}
    onCancel={onClose}
    footer={null}
    centered
    width={720}
    title="Детали письма"
    styles={{ body: { padding: 0 } }}
  >
    <div className="flex flex-col pt-3">
      <div className="flex items-center gap-4 px-6 pb-4 border-b border-slate-100 dark:border-th-high/50">
        <If is={!!senderPhotoUrl}>
          <img
            src={senderPhotoUrl || undefined}
            alt={senderName}
            width={72}
            height={72}
            loading="lazy"
            className="w-[72px] h-[72px] rounded-full object-cover flex-shrink-0"
          />
        </If>
        <If is={!senderPhotoUrl}>
          <div className="w-[72px] h-[72px] rounded-full bg-th-accent-100 text-th-accent-600 border border-th-accent-200 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50 flex items-center justify-center text-xl font-bold flex-shrink-0">
            {getInitials(senderName)}
          </div>
        </If>
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <span className="text-xs text-slate-400 dark:text-slate-500">Отправитель</span>
          <span className="text-lg font-medium text-slate-700 dark:text-slate-100 truncate">
            {senderName}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <If is={!!regNumber}>
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-50 dark:bg-th-high/50 text-slate-700 dark:text-slate-300 text-xs">
              {regNumber}
            </span>
          </If>
          <span className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
            <Calendar size={14} className="text-slate-400" />
            {date}
          </span>
        </div>
      </div>
      {children}
    </div>
  </Modal>
);
