import { useDeferredValue, useState } from "react";
import { ARCHIVED_STATUS, type IEmployee } from "../../Employees/model";
import { ORDER_BATCH_MAX } from "../model";

/** Строк в списке за один раз: тысяча сотрудников сразу замедлила бы ввод. */
const ROWS_STEP = 50;

const COLLATOR = new Intl.Collator("ru");

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, "е");

export const isArchived = ({ status }: IEmployee) => status === ARCHIVED_STATUS;

interface IParams {
  employees: IEmployee[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

/** Поиск и выбор сотрудников. Выбор от поиска не зависит. */
export const useEmployeePicker = ({ employees, selectedIds, onChange }: IParams) => {
  const [search, setSearch] = useState("");
  const [isSelectedOnly, setIsSelectedOnly] = useState(false);
  const [rowsLimit, setRowsLimit] = useState(ROWS_STEP);
  const deferredSearch = useDeferredValue(search);

  const index = employees
    .map((employee) => ({
      employee,
      text: normalize([employee.fullName, employee.position, employee.department].join("\n")),
    }))
    .sort(
      (a, b) =>
        Number(isArchived(a.employee)) - Number(isArchived(b.employee)) ||
        COLLATOR.compare(a.employee.fullName, b.employee.fullName),
    );

  const selectedSet = new Set(selectedIds);
  const words = normalize(deferredSearch).split(/\s+/).filter(Boolean);
  const found = index
    .filter(({ text }) => words.every((word) => text.includes(word)))
    .map(({ employee }) => employee);

  /** По алфавиту, архивные последними: в этом порядке приказы получат номера. */
  const selected = index.flatMap(({ employee }) =>
    selectedSet.has(employee.id) ? [employee] : [],
  );
  const isOnlySelectedShown = isSelectedOnly && selected.length > 0;
  const listed = isOnlySelectedShown ? found.filter(({ id }) => selectedSet.has(id)) : found;

  const bulk = found.filter((employee) => !isArchived(employee));
  const bulkRest = bulk.filter(({ id }) => !selectedSet.has(id));
  const freePlaces = Math.max(0, ORDER_BATCH_MAX - selected.length);

  const showFromStart = () => setRowsLimit(ROWS_STEP);

  return {
    search,
    setSearch: (value: string) => {
      setSearch(value);
      showFromStart();
    },
    isSelectedOnly: isOnlySelectedShown,
    toggleSelectedOnly: () => {
      setIsSelectedOnly(!isOnlySelectedShown);
      showFromStart();
    },
    rows: listed.slice(0, rowsLimit),
    hiddenCount: Math.max(0, listed.length - rowsLimit),
    showMore: () => setRowsLimit((current) => current + ROWS_STEP),
    selected,
    selectedSet,
    isLimitReached: freePlaces === 0,
    /** Сколько работающих сотрудников найдено и сколько из них ещё не выбрано. */
    bulkCount: bulk.length,
    bulkRestCount: bulkRest.length,
    toggle: (id: number) => {
      if (!selectedSet.has(id)) {
        if (freePlaces > 0) onChange([...selectedIds, id]);
        return;
      }
      // Иначе следующий же выбор спрятал бы всех остальных.
      if (selected.length === 1) setIsSelectedOnly(false);
      onChange(selectedIds.filter((item) => item !== id));
    },
    selectFound: () =>
      onChange([...selectedIds, ...bulkRest.slice(0, freePlaces).map(({ id }) => id)]),
    clear: () => {
      setIsSelectedOnly(false);
      onChange([]);
    },
  };
};

export type TEmployeePicker = ReturnType<typeof useEmployeePicker>;
