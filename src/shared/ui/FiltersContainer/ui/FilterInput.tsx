import { ChangeEvent, FC, useState } from "react";
import { IFilterItem } from "../model";
import { Form, Input } from "antd";
import { useDebouncedCallback, useDynamicSearchParams } from "@shared/lib";

interface IProps {
  config: IFilterItem;
}

export const FilterInput: FC<IProps> = ({ config }) => {
  const { params, setParams } = useDynamicSearchParams();

  const { placeholder, name, inputProps } = config;
  const urlValue = params[name] ?? "";
  const [value, setValue] = useState(urlValue);
  const [prevUrlValue, setPrevUrlValue] = useState(urlValue);

  if (prevUrlValue !== urlValue) {
    setPrevUrlValue(urlValue);
    setValue(urlValue);
  }

  const currentPlaceholder = Array.isArray(placeholder)
    ? placeholder[0]
    : placeholder;

  const debouncedChange = useDebouncedCallback((val: unknown) => {
    setParams(name, val);
  }, 400);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    debouncedChange(e.target.value);
  };

  return (
    <Form.Item name={name} noStyle>
      <Input
        {...inputProps}
        placeholder={currentPlaceholder}
        onChange={handleChange}
        value={value}
      />
    </Form.Item>
  );
};
