import { Calendar, FileType } from "lucide-react";
import type { RegistryItem } from "../../types";
import { cn } from "../../lib/utils";
import { CollapsibleBlock } from "../CollapsibleBlock";

interface IProps {
  item: RegistryItem;
  docType: string;
  docTypeStyle: string;
  statusStyle: string;
  statusLabel: string;
}

export const DrawerDetailsBlock = ({
  item,
  docType,
  docTypeStyle,
  statusStyle,
  statusLabel,
}: IProps) => (
  <CollapsibleBlock title="Детали письма" defaultOpen={true}>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        От кого
      </p>
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-full bg-th-accent-100 flex items-center justify-center text-sm font-bold text-th-accent-700 flex-shrink-0 dark:bg-th-accent-900/35 dark:text-th-accent-400">
          {item.sender
            .split(" ")
            .map((w: string) => w[0])
            .slice(0, 2)
            .join("")}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 leading-snug dark:text-slate-100">
            {item.sender}
          </p>
          <p className="text-[10px] text-slate-400">Отправитель</p>
        </div>
      </div>
    </div>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Копия
      </p>
      <p className="text-sm text-slate-400 italic">Не указано</p>
    </div>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Тема
      </p>
      <p className="text-sm font-semibold text-slate-800 leading-snug dark:text-slate-100">
        {item.subject}
      </p>
    </div>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Дата
      </p>
      <div className="flex items-center gap-2">
        <Calendar
          size={14}
          className="text-th-accent-500 flex-shrink-0"
        />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {item.date}
        </p>
      </div>
    </div>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Номер письма
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] text-slate-400 font-medium">
            Входящий
          </span>
          <span className="text-sm font-bold text-slate-900 font-mono dark:text-slate-100">
            {item.inboundNumber}
          </span>
        </div>
        <div className="w-px h-8 bg-slate-100 mx-1 dark:bg-th-high" />
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] text-slate-400 font-medium">
            Исходящий
          </span>
          <span className="text-sm font-bold text-slate-900 font-mono dark:text-slate-100">
            {item.outboundNumber}
          </span>
        </div>
      </div>
    </div>
    <div className="px-4 py-3.5 border-b border-slate-50">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Тип документа
      </p>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border",
          docTypeStyle,
        )}
      >
        <FileType size={12} />
        <span>{docType}</span>
      </span>
    </div>
    <div className="px-4 py-3.5">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Статус документа
      </p>
      <span
        className={cn(
          "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border capitalize",
          statusStyle,
        )}
      >
        {statusLabel}
      </span>
      {item.executor && (
        <div className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-th-high">
          <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600 border border-slate-200 flex-shrink-0 dark:bg-th-high dark:text-slate-300 dark:border-th-high">
            {item.executor.split(" ")[0][0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate dark:text-slate-100">
              {item.executor}
            </p>
            <p className="text-[10px] text-slate-400">
              Исполнитель
            </p>
          </div>
        </div>
      )}
    </div>
  </CollapsibleBlock>
);
