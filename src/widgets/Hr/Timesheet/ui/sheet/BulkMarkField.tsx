import { Button, Input } from "antd";
import { FieldError } from "../../../Form";
import { showNotReady } from "../../lib";
import { isValidMark } from "../../marks";
import { HOUR_PRESETS, MARK_CODES } from "../../model";

interface IProps {
  isCalendar: boolean;
  mark: string;
  isValid: boolean;
  onChange: (mark: string) => void;
}

export const BulkMarkField = ({ isCalendar, mark, isValid, onChange }: IProps) => {
  const label = isCalendar ? "Часов в рабочий день" : "Отметка";
  const codes = [...HOUR_PRESETS, ...(isCalendar ? [] : MARK_CODES.map((item) => item.code))];

  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="relative">
        <Input
          className="h-10"
          aria-label={label}
          status={isValid ? undefined : "error"}
          value={mark}
          onChange={(event) => onChange(event.target.value.replace(",", "."))}
        />
        {!isValid && (
          <FieldError
            className="right-3 h-10"
            message={isCalendar ? "Больше 0 и не больше 24" : "Укажите часы или код, который есть в API"}
          />
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {codes.map((code) => (
          <Button
            key={code}
            size="small"
            type={mark === code ? "primary" : "text"}
            onClick={() => (isValidMark(code) ? onChange(code) : showNotReady(`Отметка ${code}`))}
          >
            {code}
          </Button>
        ))}
        {!isCalendar && (
          <Button size="small" type="text" onClick={() => showNotReady("Очистка дня")}>
            Очистить
          </Button>
        )}
      </div>
    </div>
  );
};
