import { Select, type SelectProps } from "antd";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@shared/lib";

/** Список формы: стрелка вниз и галочка у выбранного пункта. */
export const FormSelect = <TValue extends string | number>({
  className,
  value,
  ...props
}: SelectProps<TValue>) => (
  <Select<TValue>
    {...props}
    value={value}
    className={cn("w-full", className)}
    suffix={<ChevronDown className="size-4 opacity-70" />}
    optionRender={(option) => (
      <span className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate">{option.label}</span>
        {option.value === value && <Check className="size-4 shrink-0" />}
      </span>
    )}
  />
);
