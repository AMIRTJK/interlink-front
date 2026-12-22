import { FC, useEffect, useRef } from "react";
import { IFilterItem } from "../model";
import { Form, Input, type InputRef } from "antd";
import { useDynamicSearchParams } from "@shared/lib";

interface IProps {
  config: IFilterItem;
}

export const FilterInput: FC<IProps> = ({ config }) => {
  const { params } = useDynamicSearchParams();
  const form = Form.useFormInstance();
  const inputRef = useRef<InputRef>(null);

  const { placeholder, name, inputProps } = config;
  const urlValue = params[name];

  // Значение поля хранит форма: без этого после F5 фильтр действовал бы, а поле
  // оставалось пустым. Пока человек печатает, не вмешиваемся: адрес отстаёт от
  // ввода и стёр бы последние буквы.
  useEffect(() => {
    if (inputRef.current?.input === document.activeElement) return;
    form.setFieldValue(name, urlValue);
  }, [urlValue, name, form]);

  const currentPlaceholder = Array.isArray(placeholder)
    ? placeholder[0]
    : placeholder;

  return (
    <Form.Item name={name} noStyle>
      <Input {...inputProps} ref={inputRef} placeholder={currentPlaceholder} />
    </Form.Item>
  );
};
