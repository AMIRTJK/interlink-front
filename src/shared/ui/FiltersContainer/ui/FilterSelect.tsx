import { FC, useEffect } from "react";
import { IFilterItem } from "../model";
import { Form, Select } from "antd";
import { useDynamicSearchParams } from "@shared/lib";

interface IProps {
  config: IFilterItem;
}

export const FilterSelect: FC<IProps> = ({ config }) => {
  const { params } = useDynamicSearchParams();
  const form = Form.useFormInstance();
  const { placeholder, name, options = [] } = config;

  // В адресе всё — строки, а у варианта значение может быть числом: без
  // сопоставления список показал бы «1» вместо названия.
  const urlValue = params[name];
  const selected =
    options.find(({ value }) => String(value) === urlValue)?.value ?? urlValue;

  useEffect(() => {
    form.setFieldValue(name, selected);
  }, [selected, name, form]);

  return (
    <Form.Item name={name} noStyle>
      <Select
        showSearch // Включает возможность печатать в поле
        allowClear
        placeholder={placeholder}
        options={options}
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
