import { FC, useState } from "react";
import { IFilterItem } from "../model";
import { Form, Select } from "antd";
import { useDebouncedCallback, useDynamicSearchParams } from "@shared/lib";

interface IProps {
  config: IFilterItem;
}

export const FilterSelect: FC<IProps> = ({ config }) => {
  const { params, setParams } = useDynamicSearchParams();
  const { placeholder, name, options = [] } = config;
  const urlValue = params[name];
  const [value, setValue] = useState<string | undefined>(urlValue);
  const [prevUrlValue, setPrevUrlValue] = useState<string | undefined>(urlValue);

  // Синхронизация с URL (например, при сбросе фильтров)
  if (prevUrlValue !== urlValue) {
    setPrevUrlValue(urlValue);
    setValue(urlValue);
  }

  const debouncedChange = useDebouncedCallback((val: unknown) => {
    setParams(name, val);
  }, 400);

  const handleChange = (selectedValue: string) => {
    setValue(selectedValue);
    // Если пользователь стер значение, отправляем пустую строку или undefined
    debouncedChange(selectedValue || undefined);
  };

  return (
    <Form.Item name={name} noStyle>
      <Select
        showSearch // Включает возможность печатать в поле
        allowClear
        placeholder={placeholder}
        options={options}
        value={value}
        onChange={handleChange}
        // Настройка поиска: ищем по тексту (label), игнорируя регистр
        optionFilterProp="label"
        filterOption={(input, option) =>
          (option?.label ?? "")
            .toString()
            .toLowerCase()
            .includes(input.toLowerCase())
        }
      />
    </Form.Item>
  );
};
