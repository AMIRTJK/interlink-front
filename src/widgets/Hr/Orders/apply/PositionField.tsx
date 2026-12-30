import { useId, useMemo } from "react";
import { AutoComplete, ConfigProvider, type ThemeConfig } from "antd";
import { useRegistryEmployees } from "../../Documents/api";
import { LABEL_CLASS } from "../../Settings/common";
import { cleanText } from "./lib";
import { NOT_FILLED, POSITION_MAX } from "./model";

interface IProps {
  value: string;
  onChange: (value: string) => void;
}

/** Выше окна HrDialog (z-9998): список рисуется порталом в body. */
const POPUP_STYLES = { popup: { root: { zIndex: 10000 } } };
const FIELD_THEME: ThemeConfig = { components: { Select: { borderRadius: 12 } } };
const SUGGESTIONS_MAX = 50;

const toKey = (value: string) => cleanText(value).toLowerCase();

/** Должность: свободный ввод с подсказками из карточек сотрудников. */
export const PositionField = ({ value, onChange }: IProps) => {
  const id = useId();
  const { employees } = useRegistryEmployees();

  const positions = useMemo(() => {
    const byKey = new Map<string, string>();
    for (const { position } of employees) {
      const name = cleanText(position);
      if (name && name !== NOT_FILLED && !byKey.has(toKey(name))) byKey.set(toKey(name), name);
    }
    return [...byKey].sort(([, a], [, b]) => a.localeCompare(b, "ru"));
  }, [employees]);

  const query = toKey(value);
  const options = positions
    .filter(([key]) => key !== query && key.includes(query))
    .slice(0, SUGGESTIONS_MAX)
    .map(([, name]) => ({ value: name }));

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        Новая должность
      </label>
      <ConfigProvider theme={FIELD_THEME}>
        <AutoComplete
          id={id}
          value={value}
          options={options}
          onChange={(next: string | undefined) => onChange((next ?? "").slice(0, POSITION_MAX))}
          placeholder="Введите должность"
          styles={POPUP_STYLES}
          className="mt-1 h-9 w-full"
        />
      </ConfigProvider>
    </div>
  );
};
