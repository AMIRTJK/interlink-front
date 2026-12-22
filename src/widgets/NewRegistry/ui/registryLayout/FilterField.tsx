import dayjs from "dayjs";
import { motion } from "framer-motion";
import { Filter, ChevronDown, User, Mail, Search, Calendar } from "lucide-react";
import { DatePicker, Input, Select } from "antd";
import type { IFilterItem } from "@shared/ui";
import type {
  TRegistryFilters,
  TRegistryFilterValue,
} from "./registryLayoutModel";

const getIcon = (name: string) => {
  const iconClass = "w-4 h-4 text-th-accent-200/60 mr-1";
  if (name.toLowerCase().includes("incoming"))
    return <Mail className={iconClass} />;
  if (name.toLowerCase().includes("outgoing"))
    return <Search className={iconClass} />;
  if (name.toLowerCase().includes("sender"))
    return <User className={iconClass} />;
  return <Filter className={iconClass} />;
};

interface IProps {
  item: IFilterItem;
  localFilters: TRegistryFilters;
  onChange: (key: string, value: TRegistryFilterValue) => void;
  setLocalFilters: (
    updater: (prev: TRegistryFilters) => TRegistryFilters,
  ) => void;
}

/** Одно поле фильтра: текст, выпадающий список, дата или диапазон дат. */
export const FilterField = ({
  item,
  localFilters,
  onChange,
  setLocalFilters,
}: IProps) => {
  const itemType: string = item.type;
  const isDate = itemType === "date";
  const isDateRange = itemType === "date_range" || itemType === "date-range";
  const isSelect = itemType === "select";
  const isInput = itemType === "input" || !itemType;

  // Пара подсказок приходит только у диапазона дат, у остальных полей — строка.
  const textPlaceholder = item.placeholder as string | undefined;
  const { rangeNames } = item;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: 50 },
        show: { opacity: 1, x: 0 },
      }}
    >
      <label className="text-white/80 text-sm font-medium mb-2 block">
        {item.label}
      </label>

      {isInput && (
        <Input
          placeholder={textPlaceholder}
          prefix={getIcon(item.name)}
          value={localFilters[item.name] as string | undefined} // undefined сбросит поле
          onChange={(e) => onChange(item.name, e.target.value)}
          allowClear
          className="backdrop-blur-sm [&_input::placeholder]:text-blue-100/50! [&_input::placeholder]:text-sm! transition-colors! focus-within:shadow-none! focus-within:border-[#e8e8e8]!"
        />
      )}

      {isSelect && (
        <Select
          placeholder={textPlaceholder}
          value={localFilters[item.name] || undefined} // undefined для сброса
          onChange={(val) => onChange(item.name, val)}
          options={item.options}
          allowClear
          className="w-full backdrop-blur-sm [--ant-select-active-outline-color:transparent]!"
          suffixIcon={<ChevronDown className="w-4 h-4 text-white/60" />}
        />
      )}

      {isDate && (
        <DatePicker
          className="w-full backdrop-blur-sm [&.ant-picker-focused]:border-[#e8e8e8]! [&.ant-picker-focused]:shadow-none!"
          placeholder={textPlaceholder}
          value={
            localFilters[item.name]
              ? dayjs(localFilters[item.name])
              : null // null сбросит поле
          }
          onChange={
            (date, dateString) => onChange(item.name, dateString) // dateString будет пустой строкой при очистке
          }
          suffixIcon={<Calendar className="w-4 h-4 text-th-accent-200/60" />}
        />
      )}

      {isDateRange && (
        <DatePicker.RangePicker
          className="w-full backdrop-blur-sm [&.ant-picker-focused]:border-[#e8e8e8]! [&.ant-picker-focused]:shadow-none!"
          placeholder={
            Array.isArray(item.placeholder)
              ? item.placeholder
              : ["С даты", "По дату"]
          }
          value={
            rangeNames &&
            localFilters[rangeNames[0]] &&
            localFilters[rangeNames[1]]
              ? [
                  dayjs(localFilters[rangeNames[0]]),
                  dayjs(localFilters[rangeNames[1]]),
                ]
              : null // Сброс при отсутствии дат
          }
          onChange={(dates, dateStrings) => {
            if (rangeNames) {
              setLocalFilters((prev) => {
                const next = { ...prev };
                if (!dates) {
                  // Сброс
                  delete next[rangeNames[0]];
                  delete next[rangeNames[1]];
                } else {
                  next[rangeNames[0]] = dateStrings[0];
                  next[rangeNames[1]] = dateStrings[1];
                }
                return next;
              });
            }
          }}
          suffixIcon={<Calendar className="w-4 h-4 text-th-accent-200/60" />}
          separator={<span className="text-white/40">→</span>}
          allowClear
        />
      )}
    </motion.div>
  );
};
