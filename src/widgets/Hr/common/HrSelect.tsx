import { useId, type ReactNode } from "react";
import { ConfigProvider, Select, type ThemeConfig } from "antd";
import { cn } from "@shared/lib";

export interface IHrOption {
  value: string;
  label: string;
}

interface IProps {
  label: string;
  /** Метка рядом с подписью, например `<NoBackendNote isCompact />`. */
  note?: ReactNode;
  value: string;
  options: IHrOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** Выше окна HrDialog (z-9998): список рисуется порталом в body. */
const POPUP_STYLES = { popup: { root: { zIndex: 10000 } } };
const SEARCH_FROM = 8;
/** Скругление полей HR-модуля (`rounded-xl`), чтобы список не отличался от ввода рядом. */
const SELECT_THEME: ThemeConfig = { components: { Select: { borderRadius: 12 } } };

/** Подписанный выпадающий список HR-модуля; длинный список получает поиск. */
export const HrSelect = ({ label, note, value, options, onChange, disabled, className }: IProps) => {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-1 flex min-h-5 items-center gap-1.5">
        <label
          htmlFor={id}
          className="truncate text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
        {note}
      </div>
      <ConfigProvider theme={SELECT_THEME}>
        <Select
          id={id}
          value={value}
          options={options}
          onChange={onChange}
          disabled={disabled}
          showSearch={options.length >= SEARCH_FROM ? { optionFilterProp: "label" } : false}
          styles={POPUP_STYLES}
          className="h-9 w-full"
        />
      </ConfigProvider>
    </div>
  );
};
