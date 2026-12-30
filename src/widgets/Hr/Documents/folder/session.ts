import { readListSearch } from "../../EmployeePage/lib";

const DETAILS_KEY = "hr_folder_details_open";
const OPEN = "1";

/** Раскрыты ли сведения о сотруднике; помнится, пока открыта вкладка браузера. */
export const readDetailsOpen = () => sessionStorage.getItem(DETAILS_KEY) === OPEN;

export const saveDetailsOpen = (isOpen: boolean) => {
  if (isOpen) sessionStorage.setItem(DETAILS_KEY, OPEN);
  else sessionStorage.removeItem(DETAILS_KEY);
};

let lastListSearch = "";

/**
 * Поиск и фильтр реестра, с которыми открыли дело. При возврате из документа
 * состояния перехода нет — тогда берём запомненные.
 */
export const getListSearch = (state: unknown) =>
  typeof state === "object" && state !== null && "listSearch" in state
    ? readListSearch(state)
    : lastListSearch;

export const rememberListSearch = (search: string) => {
  lastListSearch = search;
};
