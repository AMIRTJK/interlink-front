import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AppRoutes } from "@shared/config";
import type { IBackLink } from "../../Documents/document/ui/DocumentHeader";
import { readListSearch } from "../../EmployeePage/lib";

/** Передаётся между приказами, чтобы стрелка назад вела в тот же отбор. */
export interface IOrderLinkState {
  listSearch: string;
}

let lastListSearch = "";

const getListSearch = (state: unknown) =>
  typeof state === "object" && state !== null && "listSearch" in state
    ? readListSearch(state)
    : lastListSearch;

const rememberListSearch = (search: string) => {
  lastListSearch = search;
};

/** Ссылка в реестр приказов с тем отбором, из которого открыли приказ. */
export const useRegistryLink = (): { back: IBackLink; linkState: IOrderLinkState } => {
  const { state } = useLocation();
  // Запоминаем при входе: смена адреса переписывает запись истории без state.
  const [listSearch] = useState(() => getListSearch(state));
  // Окно «Уйти без сохранения?» переходит по адресу без state: тогда берём запомненное.
  useEffect(() => rememberListSearch(listSearch), [listSearch]);

  return {
    back: {
      to: { pathname: AppRoutes.HR_ORDERS, search: listSearch },
      label: "Вернуться в реестр приказов",
    },
    linkState: { listSearch },
  };
};
