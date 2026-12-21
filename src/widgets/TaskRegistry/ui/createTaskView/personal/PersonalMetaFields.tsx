import { DatePicker, Select, ConfigProvider } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { cn } from "@shared/lib";
import type { Priority, TaskStatus } from "../../../model/types";
import {
  PRIORITY_OPTIONS,
  FORM_STATUS_OPTIONS,
} from "../../../model/constants";

interface IProps {
  formPriority: Priority;
  onFormPriorityChange: (val: Priority) => void;
  formStatus: TaskStatus;
  onFormStatusChange: (val: TaskStatus) => void;
  formDueDate: string;
  onFormDueDateChange: (val: string) => void;
}

export function PersonalMetaFields({
  formPriority,
  onFormPriorityChange,
  formStatus,
  onFormStatusChange,
  formDueDate,
  onFormDueDateChange,
}: IProps) {
  return (
      <ConfigProvider
        theme={{
          token: {
            borderRadius: 16,
            controlHeight: 46,
            fontSize: 12,
            colorBgContainer: "transparent",
          },
          components: {
            DatePicker: {
              cellWidth: 24,
              cellHeight: 18,
            },
          },
        }}
      >
        {/* PRIORITY */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
            ПРИОРИТЕТ
          </label>
          <Select
            value={formPriority}
            onChange={(val) => onFormPriorityChange(val as Priority)}
            options={PRIORITY_OPTIONS.map((opt) => ({
              value: opt.value,
              label: (
                <div className="flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full shrink-0", opt.dotBg)} />
                  <span className="font-semibold">{opt.label}</span>
                </div>
              ),
            }))}
            className="w-full bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-base/90 border border-white/90 dark:border-white/10 rounded-2xl text-xs font-semibold text-[#1e2548] dark:text-slate-100 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] [&_.ant-select-selector]:border-none! [&_.ant-select-selector]:bg-transparent! [&_.ant-select-selection-item]:text-[#1e2548]! dark:[&_.ant-select-selection-item]:text-slate-100!"
          />
        </div>

        {/* STATUS */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
            СТАТУС
          </label>
          <Select
            value={formStatus}
            onChange={(val) => onFormStatusChange(val as TaskStatus)}
            options={FORM_STATUS_OPTIONS.map((opt) => ({
              value: opt.value,
              label: (
                <div className="flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full shrink-0", opt.dotBg)} />
                  <span className="font-semibold">{opt.label}</span>
                </div>
              ),
            }))}
            className="w-full bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-base/90 border border-white/90 dark:border-white/10 rounded-2xl text-xs font-semibold text-[#1e2548] dark:text-slate-100 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] [&_.ant-select-selector]:border-none! [&_.ant-select-selector]:bg-transparent! [&_.ant-select-selection-item]:text-[#1e2548]! dark:[&_.ant-select-selection-item]:text-slate-100!"
          />
        </div>

        {/* DUE DATE */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
            СРОК ВЫПОЛНЕНИЯ
          </label>
          <DatePicker
            value={formDueDate ? dayjs(formDueDate) : null}
            onChange={(d) => onFormDueDateChange(d ? d.format("YYYY-MM-DD") : "")}
            format="DD.MM.YYYY"
            placeholder="Выберите срок"
            allowClear
            placement="bottomLeft"
            className="w-full bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-base/90 border border-white/90 dark:border-white/10 rounded-2xl text-xs font-semibold text-[#1e2548] dark:text-slate-100 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
          />
        </div>
      </ConfigProvider>
  );
}
