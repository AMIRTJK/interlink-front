import type { Ref } from "react";
import { cn } from "@shared/lib";
import { FIELD_CLASS } from "../common";
import { DICTIONARY_CODE_MAX, DICTIONARY_NAME_MAX } from "./model";

export interface IItemValue {
  name: string;
  code: string;
}

interface IProps {
  value: IItemValue;
  onChange: (value: IItemValue) => void;
  hasCode: boolean;
  isInvalid: boolean;
  namePlaceholder: string;
  errorId: string;
  firstFieldRef?: Ref<HTMLInputElement>;
}

/** Поля значения справочника: название, а у кодов табеля ещё и код. */
export const ItemFields = ({
  value,
  onChange,
  hasCode,
  isInvalid,
  namePlaceholder,
  errorId,
  firstFieldRef,
}: IProps) => (
  <>
    {hasCode && (
      <input
        ref={firstFieldRef}
        value={value.code}
        maxLength={DICTIONARY_CODE_MAX}
        onChange={(e) => onChange({ ...value, code: e.target.value })}
        placeholder="Код"
        aria-label="Код"
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        className={cn(FIELD_CLASS, "h-9 w-20! shrink-0")}
      />
    )}
    <input
      ref={hasCode ? undefined : firstFieldRef}
      value={value.name}
      maxLength={DICTIONARY_NAME_MAX}
      onChange={(e) => onChange({ ...value, name: e.target.value })}
      placeholder={namePlaceholder}
      aria-label="Название"
      aria-invalid={isInvalid}
      aria-describedby={isInvalid ? errorId : undefined}
      className={cn(FIELD_CLASS, "h-9 min-w-0 flex-1")}
    />
  </>
);
