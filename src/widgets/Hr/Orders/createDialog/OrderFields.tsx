import { useId } from "react";
import { cn } from "@shared/lib";
import { HrSelect } from "../../common";
import type { IBlank } from "../../Settings/blanks/model";
import { FIELD_CLASS, LABEL_CLASS } from "../../Settings/common";
import { ORDER_BASIS_MAX, ORDER_TITLE_MAX } from "../model";
import { ORDER_DATE_MAX, ORDER_DATE_MIN, type IOrderDraft } from "./useOrderDraft";

interface IProps {
  draft: IOrderDraft;
  title: string;
  /** Название вида: вернув его, пользователь снова включает автоматическое. */
  defaultTitle: string;
  isDateValid: boolean;
  blanks: IBlank[];
  isDisabled: boolean;
  onChange: (patch: Partial<IOrderDraft>) => void;
}

const NO_BLANK = "none";
/** Та же высота подписи, что у `HrSelect`: поля в строке стоят вровень. */
const FIELD_LABEL_CLASS = cn(LABEL_CLASS, "mb-1 flex min-h-5 items-center");

export const OrderFields = ({
  draft,
  title,
  defaultTitle,
  isDateValid,
  blanks,
  isDisabled,
  onChange,
}: IProps) => {
  const id = useId();
  const blankOptions = [
    { value: NO_BLANK, label: "Без бланка" },
    ...blanks
      .filter(({ isActive }) => isActive)
      .map((blank) => ({ value: blank.id, label: blank.name || "Бланк без названия" })),
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="min-w-0 sm:col-span-2">
        <label htmlFor={`${id}-title`} className={FIELD_LABEL_CLASS}>
          Название
        </label>
        <input
          id={`${id}-title`}
          value={title}
          maxLength={ORDER_TITLE_MAX}
          disabled={isDisabled}
          required
          aria-invalid={!title.trim()}
          onChange={({ target }) =>
            onChange({ customTitle: target.value === defaultTitle ? null : target.value })
          }
          className={cn(FIELD_CLASS, "h-9")}
        />
      </div>
      <div className="min-w-0">
        <label htmlFor={`${id}-date`} className={FIELD_LABEL_CLASS}>
          Дата приказа
        </label>
        <input
          id={`${id}-date`}
          type="date"
          min={ORDER_DATE_MIN}
          max={ORDER_DATE_MAX}
          value={draft.orderDate}
          disabled={isDisabled}
          required
          aria-invalid={!isDateValid}
          onChange={({ target }) => onChange({ orderDate: target.value })}
          className={cn(FIELD_CLASS, "h-9 dark:[color-scheme:dark]")}
        />
      </div>
      <HrSelect
        label="Фирменный бланк"
        value={draft.blankId ?? NO_BLANK}
        options={blankOptions}
        disabled={isDisabled}
        onChange={(value) => onChange({ blankId: value === NO_BLANK ? null : value })}
      />
      <div className="min-w-0 sm:col-span-2">
        <label htmlFor={`${id}-basis`} className={FIELD_LABEL_CLASS}>
          Основание
        </label>
        <textarea
          id={`${id}-basis`}
          value={draft.basis}
          maxLength={ORDER_BASIS_MAX}
          rows={3}
          disabled={isDisabled}
          onChange={({ target }) => onChange({ basis: target.value })}
          placeholder="Например: заявление сотрудника, трудовой договор"
          className={cn(FIELD_CLASS, "block min-h-20 resize-y py-2 leading-5")}
        />
      </div>
    </div>
  );
};
