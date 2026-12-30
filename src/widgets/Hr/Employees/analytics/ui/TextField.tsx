import { useId, type ReactNode } from "react";
import { Input } from "antd";

interface IProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  prefix?: ReactNode;
  inputMode?: "text" | "numeric";
}

/** Подписанное поле в размер `HrSelect`, чтобы ряд фильтров стоял ровно. */
export const TextField = ({ label, value, onChange, placeholder, prefix, inputMode }: IProps) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <div className="mb-1 flex min-h-5 items-center">
        <label
          htmlFor={id}
          className="truncate text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      </div>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        prefix={prefix}
        inputMode={inputMode}
        allowClear
        className="h-9 w-full rounded-xl!"
      />
    </div>
  );
};
