import { useState } from "react";
import { useLocation } from "react-router-dom";
import type { IBackLink } from "./ui/DocumentHeader";
import { getFolderPath } from "../paths";

type TSearchField = "listSearch" | "folderSearch";

const readSearch = (state: unknown, field: TSearchField): string => {
  if (typeof state !== "object" || state === null) return "";
  const value = (state as Partial<Record<TSearchField, unknown>>)[field];
  return typeof value === "string" ? value : "";
};

/** Ссылка в личное дело с тем видом и поиском, из которых открыли документ. */
export const useFolderLink = (employeeId: number) => {
  const { state } = useLocation();
  // Запоминаем при входе: смена адреса переписывает запись истории без state.
  const [{ listSearch, folderSearch }] = useState(() => ({
    listSearch: readSearch(state, "listSearch"),
    folderSearch: readSearch(state, "folderSearch"),
  }));
  return {
    to: { pathname: getFolderPath(employeeId), search: folderSearch },
    state: { listSearch },
  };
};

/** Та же ссылка для стрелки в шапке. */
export const useFolderBack = (employeeId: number): IBackLink => ({
  ...useFolderLink(employeeId),
  label: "Вернуться в личное дело",
});
