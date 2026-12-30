/**
 * Второстепенные колонки появляются по ширине самой таблицы, а не окна: открытое
 * боковое меню тоже сужает её. Порядок появления — по важности для поиска человека.
 */
export const COLUMN_VISIBILITY = {
  position: "hidden @min-[680px]:table-cell",
  department: "hidden @min-[840px]:table-cell",
  organization: "hidden @min-[1500px]:table-cell",
  status: "hidden @min-[500px]:table-cell",
  hireDate: "hidden @min-[1320px]:table-cell",
  email: "hidden @min-[1140px]:table-cell",
  phone: "hidden @min-[1000px]:table-cell",
} as const;

/** Должность второй строкой под ФИО, пока для неё нет своей колонки. */
export const POSITION_UNDER_NAME_CLASS = "@min-[680px]:hidden";

/** Организация второй строкой под отделом — по той же причине. */
export const ORGANIZATION_UNDER_DEPARTMENT_CLASS = "@min-[1500px]:hidden";

type TColumnKey = keyof typeof COLUMN_VISIBILITY;

interface IColumn {
  key: TColumnKey;
  title: string;
  /** Ширина; весь остаток достаётся колонке «Сотрудник». */
  width: string;
}

export const COLUMNS: IColumn[] = [
  {
    key: "position",
    title: "Должность",
    width: "w-[22%] @min-[1000px]:w-[15%] @min-[1140px]:w-[12%] @min-[1500px]:w-[11%]",
  },
  {
    key: "department",
    title: "Подразделение",
    width: "w-[18%] @min-[1000px]:w-[14%] @min-[1140px]:w-[12%] @min-[1500px]:w-[11%]",
  },
  { key: "organization", title: "Организация", width: "w-[10%]" },
  { key: "status", title: "Статус", width: "w-[172px]" },
  { key: "hireDate", title: "Дата приёма", width: "w-[136px]" },
  { key: "email", title: "Почта", width: "w-[13%]" },
  { key: "phone", title: "Телефон", width: "w-[164px]" },
];
