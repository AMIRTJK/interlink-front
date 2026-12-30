import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Pencil, X, ShieldCheck, Shield } from 'lucide-react';
import { Tooltip } from '@shared/ui';
import { If } from '@shared/ui/If';
import { IOrderRecord, ORDER_STATUS_LABELS } from '../model';
import { getStatusConfig, parseDate } from '../lib';
import { OrderDetailSidebar } from './orderDetailModal/OrderDetailSidebar';

export interface IOrderDetailModalProps {
  record: IOrderRecord;
  onClose: () => void;
}

export const OrderDetailModal = ({
  record,
  onClose,
}: IOrderDetailModalProps) => {
  const statusCfg = getStatusConfig(record.status);
  const { day, month, year } = parseDate(record.date || record.orderDate || '');
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-4 z-50 flex flex-col rounded-2xl ui-glass-overlay bg-white shadow-2xl overflow-hidden dark:bg-th-raised">
        {/* TOP BAR */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0 dark:border-th-high">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Назад"
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors shrink-0 dark:hover:bg-th-high dark:hover:text-white"
            >
              <ArrowLeft size={17} />
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-[#1E3A5F] dark:text-slate-100 text-base leading-tight truncate">
                <span>Приказ №</span>
                <span>{record.number}</span>
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${statusCfg.bg} ${statusCfg.text}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
              <span>{ORDER_STATUS_LABELS[record.status] || record.status}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {/* Сервер пока умеет только создавать приказы: «правка» порождала бы дубль. */}
            <Tooltip title="Изменение приказа пока не поддерживается сервером">
              <span className="inline-flex cursor-not-allowed">
                <button
                  type="button"
                  disabled
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#1E3A5F] text-[#1E3A5F] dark:border-th-accent-500/60 dark:text-th-accent-300 text-sm font-medium opacity-50 pointer-events-none"
                >
                  <Pencil size={14} />
                  <span>Редактировать</span>
                </button>
              </span>
            </Tooltip>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors dark:hover:bg-th-high dark:hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* MODAL BODY */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 dark:bg-th-base/50">
          <div className="flex gap-6 h-full">
            {/* LEFT — Document card */}
            <div className="flex-1 min-w-0">
              <div className="bg-white rounded-2xl shadow-sm p-8 dark:bg-th-raised">
                {/* Header */}
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center mb-3">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-4xl border border-gray-200 bg-gray-50 dark:border-th-high dark:bg-th-base"
                      aria-label="Герб"
                    >
                      🇹🇯
                    </div>
                  </div>
                  <p className="text-[12px] font-bold text-gray-900 uppercase tracking-wide leading-snug dark:text-slate-100">
                    МИНИСТЕРСТВО ФИНАНСОВ РЕСПУБЛИКИ ТАДЖИКИСТАН
                  </p>
                  <div className="border-t border-gray-300 my-3 dark:border-th-high" />
                  <p className="text-[20px] font-bold text-gray-900 tracking-[0.22em] dark:text-slate-100">
                    П Р И К А З
                  </p>
                  <p className="text-[12px] text-slate-500 italic mt-1 dark:text-slate-400">
                    {record.type}
                  </p>
                </div>

                {/* Date/Number row */}
                <div className="flex items-baseline justify-between gap-4 mb-5 text-sm text-gray-700 dark:text-slate-300">
                  <span>
                    <span>от «</span>
                    <span>{day}</span>
                    <span>» </span>
                    <span>{month}</span>
                    <span> </span>
                    <span>{year}</span>
                    <span>г.</span>
                  </span>
                  <span>
                    <span>№ </span>
                    <span className="font-semibold">{record.number}</span>
                  </span>
                </div>

                {/* Legal body */}
                <p className="text-[12px] text-gray-600 leading-relaxed mb-4 text-justify dark:text-slate-300">
                  В соответствии с постановлением Правительства Республики Таджикистан
                  от 31 октября 2014 года, №694 «О порядке назначения на должности и
                  освобождения от должностей руководителей местных структур
                  центральных органов исполнительной власти государства» и пунктом 12
                  Положения о Министерстве финансов Республики Таджикистан,
                  утверждённого постановлением Правительства Республики Таджикистан от
                  2 апреля 2015 года, №187,
                </p>

                <If is={record.basis.trim().length > 0}>
                  <p className="text-[12px] text-gray-500 italic mb-4 text-justify leading-relaxed dark:text-slate-400">
                    {record.basis}
                  </p>
                </If>

                <p className="text-center text-[13px] font-bold text-gray-900 tracking-[0.18em] mb-5 dark:text-slate-100">
                  П Р И К А З Ы В А Ю:
                </p>

                <If is={record.points.filter((p) => p.trim()).length > 0}>
                  <div className="space-y-3 mb-6">
                    {record.points
                      .filter((p) => p.trim())
                      .map((point, idx) => (
                        <p
                          key={`pt-${idx}`}
                          className="text-[12px] text-gray-800 leading-relaxed dark:text-slate-100"
                        >
                          <span className="font-semibold">{idx + 1}. </span>
                          <span>{point}</span>
                        </p>
                      ))}
                  </div>
                </If>

                {/* Signature row */}
                <div className="flex items-end justify-between gap-8 pt-6 border-t border-gray-200 mt-6 dark:border-th-high">
                  <div>
                    <p className="text-[12px] font-medium text-gray-800 mb-1 dark:text-slate-100">
                      Министр финансов
                    </p>
                    <div className="w-28 border-b border-gray-400 dark:border-th-higher mt-5" />
                  </div>
                  <div className="text-right flex items-center gap-2 justify-end">
                    <If is={record.ministerSigned}>
                      <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </If>
                    <If is={!record.ministerSigned}>
                      <Shield size={15} className="text-slate-300 dark:text-slate-500 shrink-0" />
                    </If>
                    <p className="text-[12px] font-semibold text-gray-800 dark:text-slate-100">
                      {record.ministerName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <OrderDetailSidebar record={record} />
          </div>
        </div>
      </div>
    </>
  );
};
