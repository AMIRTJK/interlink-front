import { DatePicker } from "antd";
import dayjs from "dayjs";
import { cn } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config/texts";
import { If } from "../If";
import { CARD_CLS, LABEL_CLS, type IAssignmentStatusOption } from "./model";

interface IProps {
  readOnly: boolean;
  status: string;
  statusOptions: readonly IAssignmentStatusOption[];
  activeStatusLabel: string;
  onStatusChange?: (value: string) => void;
  deadline: string;
  onDeadlineChange?: (value: string) => void;
}

export const AssignmentStatusDeadline = ({
  readOnly,
  status,
  statusOptions,
  activeStatusLabel,
  onStatusChange,
  deadline,
  onDeadlineChange,
}: IProps) => (
  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
    <div className={cn(CARD_CLS, "sm:col-span-3")}>
      <span className={LABEL_CLS}>Статус</span>
      <If is={readOnly || statusOptions.length === 0}>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {activeStatusLabel || "—"}
        </p>
      </If>
      <If is={!readOnly && statusOptions.length > 0}>
        <div className="flex items-center gap-1.5">
          {statusOptions.map((opt) => {
            const isActive = status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusChange?.(opt.value)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap",
                  isActive
                    ? "bg-th-accent-600 border-th-accent-600 text-white shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </If>
    </div>

    <div className={cn(CARD_CLS, "sm:col-span-2")}>
      <span className={LABEL_CLS}>Срок</span>
      <If is={readOnly}>
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">
          {deadline ? dayjs(deadline).format("DD.MM.YYYY") : "—"}
        </p>
      </If>
      <If is={!readOnly}>
        <DatePicker
          value={deadline ? dayjs(deadline) : null}
          onChange={(d) => onDeadlineChange?.(d ? d.format("YYYY-MM-DD") : "")}
          format="DD.MM.YYYY"
          placeholder={COMMON_TEXTS.selectDate}
          variant="borderless"
          className="w-full! p-0! [&_.ant-picker-input>input]:text-red-600! dark:[&_.ant-picker-input>input]:text-red-400! [&_.ant-picker-input>input]:font-medium! [&_.ant-picker-input>input]:text-sm!"
        />
      </If>
    </div>
  </div>
);
