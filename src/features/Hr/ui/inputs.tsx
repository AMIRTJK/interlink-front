import React from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { If, Tooltip } from "@shared/ui";

interface IFormItemProps { label: string; error?: string; required?: boolean; className?: string; note?: React.ReactNode; children: React.ReactNode; }

export const FormItem = ({ label, error, required, className = "", note, children }: IFormItemProps) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-xs font-semibold text-gray-600 dark:text-slate-400 flex items-center gap-0.5">
        <If is={required}><span className="text-red-500">*</span></If>
        {label}
        <If is={note}><span className="ml-1.5 flex">{note}</span></If>
      </label>
      {children}
      <If is={error}><span className="text-[11px] text-red-500 font-medium">{error}</span></If>
    </div>
  );
};

export const SectionTitle = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => {
  return (
    <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
      {icon}
      <span>{children}</span>
    </p>
  );
};

const inputShell = "w-full rounded-xl border text-sm outline-none transition-colors";

const getInputClasses = (hasError?: boolean, disabled?: boolean) => {
  if (disabled) return `${inputShell} border-gray-200 bg-gray-100 dark:border-th-raised dark:bg-th-base text-gray-400 dark:text-slate-600 cursor-not-allowed`;
  if (hasError) return `${inputShell} border-red-300 bg-red-50/30 dark:border-red-900/50 dark:bg-red-950/10 text-gray-800 dark:text-slate-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/20`;
  return `${inputShell} border-gray-200 bg-gray-50 dark:border-th-raised dark:bg-th-base/50 text-gray-800 dark:text-slate-200 focus:border-th-accent-400 focus:ring-2 focus:ring-th-accent-500/20`;
};

interface IIconInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
  hasError?: boolean;
}

export const IconInput = ({ value, onChange, icon, hasError, ...rest }: IIconInputProps) => {
  return (
    <div className="relative">
      <If is={icon}>
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-slate-700 pointer-events-none flex">
          {icon}
        </span>
      </If>
      <input
        {...rest}
        value={value ?? ""}
        onChange={onChange}
        className={`${getInputClasses(hasError, rest.disabled)} h-11 ${icon ? "pl-9 pr-3" : "px-3"}`}
      />
    </div>
  );
};

interface IPhoneInputProps {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  id?: string;
  hasError?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

export const PhoneInput = ({ value, onChange, placeholder, id, hasError, disabled, readOnly }: IPhoneInputProps) => {
  const onlyDigits9 = (v: string) => (v || "").replace(/\D/g, "").slice(0, 9);
  return (
    <div className="flex items-stretch">
      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 dark:border-th-raised dark:bg-th-base text-sm text-gray-500 dark:text-slate-500 select-none">
        +992
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        value={value ?? ""}
        onChange={(e) => onChange?.(onlyDigits9(e.target.value))}
        className={`flex-1 min-w-0 h-11 px-3 rounded-r-xl border text-sm outline-none transition-colors ${
          disabled
            ? "border-gray-200 bg-gray-100 dark:border-th-raised dark:bg-th-base text-gray-400 dark:text-slate-600 cursor-not-allowed"
            : readOnly
              ? "border-gray-200 bg-gray-100 dark:border-th-raised dark:bg-th-base text-gray-500 dark:text-slate-400 cursor-default"
            : hasError
              ? "border-red-300 bg-red-50/30 dark:border-red-900/50 dark:bg-red-950/10 text-gray-800 dark:text-slate-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/20"
              : "border-gray-200 bg-gray-50 dark:border-th-raised dark:bg-th-base/50 text-gray-800 dark:text-slate-200 focus:border-th-accent-400 focus:ring-2 focus:ring-th-accent-500/20"
        }`}
      />
    </div>
  );
};

export interface ISegOption {
  value: string;
  label: string;
  activeClass: string;
  showCheck?: boolean;
  /** Почему значение нельзя выбрать; уже выбранное остаётся доступным. */
  disabledHint?: string;
}

interface ISegmentControlProps {
  value?: string;
  onChange?: (v: string) => void;
  options: ISegOption[];
}

const getSegClass = (option: ISegOption, isActive: boolean, isDisabled: boolean) => {
  if (isActive) return `cursor-pointer ${option.activeClass}`;
  const idle = "bg-gray-50 dark:bg-th-base/50 text-gray-500 dark:text-slate-500 border-gray-200 dark:border-th-raised";
  return isDisabled
    ? `cursor-not-allowed border-dashed opacity-60 ${idle}`
    : `cursor-pointer hover:bg-gray-100 dark:hover:bg-th-raised ${idle}`;
};

export const SegmentControl = ({ value, onChange, options }: ISegmentControlProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        const isDisabled = Boolean(o.disabledHint) && !active;
        const button = (
          <button
            type="button"
            key={o.value}
            // Не disabled: такая кнопка не получает фокус и не показывает подсказку.
            aria-disabled={isDisabled || undefined}
            onClick={() => {
              if (!isDisabled) onChange?.(o.value);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 h-11 rounded-xl text-xs font-medium whitespace-nowrap border transition-all ${getSegClass(o, active, isDisabled)}`}
          >
            <If is={active && o.showCheck}>
              <ChevronDown size={12} />
            </If>
            <span>{o.label}</span>
          </button>
        );
        return isDisabled ? (
          <Tooltip key={o.value} title={o.disabledHint}>
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
};

interface ITextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  hasError?: boolean;
}

export const TextArea = ({ value, onChange, hasError, ...rest }: ITextAreaProps) => {
  return (
    <textarea
      {...rest}
      value={value ?? ""}
      onChange={onChange}
      className={`${getInputClasses(hasError, rest.disabled)} py-2.5 px-3 min-h-20 resize-y`}
    />
  );
};

interface IPasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  hasError?: boolean;
}

export const PasswordInput = ({ value, onChange, hasError, ...rest }: IPasswordInputProps) => {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <input
        {...rest}
        type={show ? "text" : "password"}
        value={value ?? ""}
        onChange={onChange}
        className={`${getInputClasses(hasError, rest.disabled)} h-11 pl-3 pr-10`}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer flex items-center justify-center"
      >
        <If is={show}>
          <EyeOff size={16} />
        </If>
        <If is={!show}>
          <Eye size={16} />
        </If>
      </button>
    </div>
  );
};
