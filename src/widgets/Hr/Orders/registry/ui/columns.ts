/** Колонки появляются по ширине таблицы, а не окна: боковое меню тоже сужает её. */
export const COLUMN_VISIBILITY = {
  employee: "hidden @min-[640px]:table-cell",
  department: "hidden @min-[900px]:table-cell",
  type: "hidden @min-[1000px]:table-cell",
  status: "hidden @min-[460px]:table-cell",
  date: "hidden @min-[760px]:table-cell",
  signedBy: "hidden @min-[1100px]:table-cell",
} as const;

/** Сведения под названием или именем, пока для них нет своей колонки. */
export const UNDER_NAME_VISIBILITY = {
  employee: "@min-[640px]:hidden",
  department: "@min-[900px]:hidden",
  status: "@min-[460px]:hidden",
  date: "@min-[760px]:hidden",
} as const;

interface IColumn {
  key: keyof typeof COLUMN_VISIBILITY;
  title: string;
  /** Ширина; весь остаток достаётся колонке «Номер и название». */
  width: string;
}

export const COLUMNS: IColumn[] = [
  {
    key: "employee",
    title: "Сотрудник",
    width: "w-[30%] @min-[900px]:w-[22%] @min-[1000px]:w-[19%] @min-[1100px]:w-[18%]",
  },
  { key: "department", title: "Подразделение", width: "w-[14%] @min-[1100px]:w-[12%]" },
  { key: "type", title: "Вид", width: "w-[116px]" },
  { key: "status", title: "Статус", width: "w-[134px]" },
  { key: "date", title: "Дата", width: "w-[92px]" },
  { key: "signedBy", title: "Подписание", width: "w-[13%]" },
];
