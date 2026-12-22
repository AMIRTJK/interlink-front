import { useState } from "react";
import { useDebouncedCallback } from "./useDebouncedCallback";

const URL_WRITE_DELAY_MS = 350;

/**
 * Текст поля ввода, который хранится в адресе: само поле меняется сразу,
 * адрес — с задержкой. Когда адрес сменился снаружи (ссылка в меню), поле
 * берёт новое значение, если в нём нет ещё не записанного ввода.
 */
export const useUrlSearchText = (
  urlValue: string,
  onCommit: (value: string) => void,
) => {
  const [text, setText] = useState(urlValue);
  const [syncedValue, setSyncedValue] = useState(urlValue);

  if (syncedValue !== urlValue) {
    setSyncedValue(urlValue);
    if (text === syncedValue) setText(urlValue);
  }

  const commit = useDebouncedCallback((value: unknown) => {
    onCommit(String(value ?? ""));
  }, URL_WRITE_DELAY_MS);

  const changeText = (value: string) => {
    setText(value);
    commit(value);
  };

  return [text, changeText] as const;
};
