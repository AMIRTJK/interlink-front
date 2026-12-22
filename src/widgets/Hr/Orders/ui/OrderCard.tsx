import React from 'react';
import { ShieldCheck, Shield, ChevronRight } from 'lucide-react';
import { Avatar } from '@shared/ui';
import { IOrderRecord, ORDER_STATUS_LABELS } from '../model';
import { getInitials } from '@shared/lib';
import { getStatusConfig } from '../lib';

export interface IOrderCardProps {
  order: IOrderRecord;
  index: number;
  onClick: (order: IOrderRecord) => void;
}

export const OrderCard = ({ order, index, onClick }: IOrderCardProps) => {
  const scfg = getStatusConfig(order.status);
  const execInitials = getInitials(order.executorName);
  const pointsCount = order.points.filter((p) => p.trim()).length;
  const attachmentsCount = order.attachments.length;

  return (
    <tr
      onClick={() => onClick(order)}
      className="group border-b last:border-b-0 border-b-slate-100 dark:border-b-th-high/60 border-l-2 border-l-transparent transition-all cursor-pointer hover:border-l-[#1E3A5F] dark:hover:border-l-th-accent-500 hover:bg-slate-50 dark:hover:bg-th-high/50"
    >
      {/* № */}
      <td className="px-4 py-3">
        <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{index + 1}</span>
      </td>
      {/* Вид */}
      <td className="px-4 py-3">
        <span className="text-sm font-medium text-[#1E3A5F] dark:text-slate-100">{order.type}</span>
      </td>
      {/* Номер */}
      <td className="px-4 py-3 hidden sm:table-cell">
        <span className="font-mono text-xs rounded px-2 py-0.5 bg-slate-50 text-slate-600 dark:bg-th-base dark:text-slate-300">
          {order.number}
        </span>
      </td>
      {/* Дата */}
      <td className="px-4 py-3 hidden md:table-cell">
        <span className="text-xs text-slate-400">{order.date}</span>
      </td>
      {/* Исполнитель */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <div className="flex items-center gap-2">
          <Avatar
            colleague={{
              id: order.executorId,
              name: order.executorName,
              initials: execInitials,
              photo: order.executorPhoto,
            }}
            className="w-7 h-7 text-[10px]"
            allowPreview={true}
          />
          <span className="text-xs truncate max-w-[110px] text-slate-600 dark:text-slate-300">
            {order.executorName}
          </span>
        </div>
      </td>
      {/* Министр */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <div className="flex items-center gap-2">
          {order.ministerSigned ? (
            <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
          ) : (
            <Shield size={14} className="text-slate-300 dark:text-slate-500 shrink-0" />
          )}
          <span className="text-xs truncate max-w-[110px] text-slate-600 dark:text-slate-300">
            {order.ministerName}
          </span>
        </div>
      </td>
      {/* Пунктов */}
      <td className="px-4 py-3 hidden md:table-cell text-center">
        <span className="inline-flex items-center justify-center min-w-[24px] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300">
          {pointsCount}
        </span>
      </td>
      {/* Приложений */}
      <td className="px-4 py-3 hidden md:table-cell text-center">
        <span
          className={`inline-flex items-center justify-center min-w-[24px] h-5 px-1.5 rounded-full text-[11px] font-semibold ${
            attachmentsCount > 0
              ? 'bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-400'
              : 'bg-slate-100 text-slate-500 dark:bg-th-high dark:text-slate-400'
          }`}
        >
          {attachmentsCount}
        </span>
      </td>
      {/* Статус */}
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${scfg.bg} ${scfg.text}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${scfg.dot}`} />
          <span>{ORDER_STATUS_LABELS[order.status] || order.status}</span>
        </span>
      </td>
      {/* Действия */}
      <td className="px-4 py-3">
        <ChevronRight
          size={15}
          className="text-slate-300 dark:text-slate-600 group-hover:text-[#1E3A5F] dark:group-hover:text-slate-200 transition-colors"
        />
      </td>
    </tr>
  );
};
