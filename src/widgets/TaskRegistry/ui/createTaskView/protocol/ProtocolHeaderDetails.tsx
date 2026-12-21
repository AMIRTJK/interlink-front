import * as React from "react";
import { FileText } from "lucide-react";
import { DatePicker, ConfigProvider } from "antd";
import dayjs from "dayjs";
import { cn } from "@shared/lib";
import type { Colleague, IBatchGlobal } from "../../../model/types";
import { ProtocolChairmanField } from "./header/ProtocolChairmanField";
import { ProtocolParticipantsField } from "./header/ProtocolParticipantsField";

interface IProps {
  colleagues: Colleague[];
  batchGlobal: IBatchGlobal;
  onBatchGlobalChange: (val: IBatchGlobal) => void;
  participantsQuery: string;
  onParticipantsQueryChange: (val: string) => void;
  participantsOpen: boolean;
  onParticipantsOpenChange: (open: boolean) => void;
  onToggleParticipant: (id: string) => void;
  chairmanSelectOpen: boolean;
  onChairmanSelectOpenChange: (open: boolean) => void;
  mode?: "create" | "edit" | "view";
}

export function ProtocolHeaderDetails({
  colleagues,
  batchGlobal,
  onBatchGlobalChange,
  participantsQuery,
  onParticipantsQueryChange,
  participantsOpen,
  onParticipantsOpenChange,
  onToggleParticipant,
  chairmanSelectOpen,
  onChairmanSelectOpenChange,
  mode = "create",
}: IProps) {
  const isView = mode === "view";
  const chairmanRef = React.useRef<HTMLDivElement>(null);
  const participantsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (chairmanRef.current && !chairmanRef.current.contains(target)) {
        onChairmanSelectOpenChange(false);
      }
      if (participantsRef.current && !participantsRef.current.contains(target)) {
        onParticipantsOpenChange(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onChairmanSelectOpenChange, onParticipantsOpenChange]);


  return (
    <div
      className={cn(
        "bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none ui-glass ui-glass--flat dark:bg-th-base/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 rounded-[2.5rem] p-7 shadow-[0_20px_60px_-10px_rgb(var(--th-accent-rgb)/0.16)] dark:shadow-none space-y-6 relative",
        chairmanSelectOpen || participantsOpen ? "z-30" : "z-10",
      )}
    >
      {/* Title Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#10b981] flex items-center justify-center text-white shadow-md shadow-emerald-200 shrink-0">
          <FileText size={18} />
        </div>
        <h2 className="text-lg font-black text-[#1e2548] dark:text-slate-100 tracking-tight">
          Детальная информация
        </h2>
      </div>

      {/* 2x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <ProtocolChairmanField
          colleagues={colleagues}
          batchGlobal={batchGlobal}
          onBatchGlobalChange={onBatchGlobalChange}
          chairmanSelectOpen={chairmanSelectOpen}
          onChairmanSelectOpenChange={onChairmanSelectOpenChange}
          containerRef={chairmanRef}
          isView={isView}
        />

        <ProtocolParticipantsField
          colleagues={colleagues}
          batchGlobal={batchGlobal}
          participantsQuery={participantsQuery}
          onParticipantsQueryChange={onParticipantsQueryChange}
          participantsOpen={participantsOpen}
          onParticipantsOpenChange={onParticipantsOpenChange}
          onToggleParticipant={onToggleParticipant}
          containerRef={participantsRef}
          isView={isView}
        />

        {/* ДАТА */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block h-3.5">
            ДАТА {!isView && <span className="text-red-500">*</span>}
          </label>
          {isView ? (
            <div className="h-12 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-base/90 border border-white/90 dark:border-white/10 rounded-2xl flex items-center text-xs font-bold text-[#1e2548] dark:text-slate-100 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
              {batchGlobal.date ? dayjs(batchGlobal.date).format("DD.MM.YYYY") : <span className="text-slate-400 font-normal italic">Не указана</span>}
            </div>
          ) : (
            <ConfigProvider
              theme={{
                token: {
                  borderRadius: 16,
                  controlHeight: 48,
                  fontSize: 12,
                },
              }}
            >
              <DatePicker
                value={batchGlobal.date ? dayjs(batchGlobal.date) : null}
                onChange={(d) =>
                  onBatchGlobalChange({
                    ...batchGlobal,
                    date: d ? d.format("YYYY-MM-DD") : "",
                  })
                }
                format="DD.MM.YYYY"
                placeholder="Выберите дату"
                allowClear
                placement="bottomLeft"
                className="w-full h-12 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-base/90 border border-white/90 dark:border-white/10 rounded-2xl text-xs font-semibold text-[#1e2548] dark:text-slate-100 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] [&_.ant-picker-input_input]:text-xs! [&_.ant-picker-input_input]:font-semibold!"
              />
            </ConfigProvider>
          )}
        </div>

        {/* НОМЕР */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block h-3.5">
            НОМЕР
          </label>
          {isView ? (
            <div className="h-12 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl flex items-center text-xs font-bold text-[#1e2548] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
              {batchGlobal.number ? `№ ${batchGlobal.number}` : <span className="text-slate-400 font-normal italic">Без номера</span>}
            </div>
          ) : (
            <input
              type="text"
              value={batchGlobal.number}
              onChange={(e) =>
                onBatchGlobalChange({ ...batchGlobal, number: e.target.value })
              }
              className="w-full h-12 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none text-xs font-semibold text-[#1e2548] placeholder:text-[#9aa2c8] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
              placeholder="№ протокола"
            />
          )}
        </div>
      </div>
    </div>
  );
}
