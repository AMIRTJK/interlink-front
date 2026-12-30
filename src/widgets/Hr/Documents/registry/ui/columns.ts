/** Колонки появляются по ширине таблицы, а не окна: боковое меню тоже сужает её. */
export const COLUMN_VISIBILITY = {
  department: "hidden @min-[820px]:table-cell",
  documents: "",
  recent: "hidden @min-[1020px]:table-cell",
  updatedAt: "hidden @min-[600px]:table-cell",
} as const;

/** Отдел рядом с должностью, пока для него нет своей колонки. */
export const DEPARTMENT_UNDER_NAME_CLASS = "@min-[820px]:hidden";

interface IColumn {
  key: keyof typeof COLUMN_VISIBILITY;
  title: string;
  /** Ширина; весь остаток достаётся колонке «Сотрудник». */
  width: string;
}

export const COLUMNS: IColumn[] = [
  { key: "department", title: "Подразделение", width: "w-[20%] @min-[1020px]:w-[16%]" },
  { key: "documents", title: "Документы", width: "w-[136px] @min-[600px]:w-[168px]" },
  { key: "recent", title: "Последние документы", width: "w-[32%]" },
  { key: "updatedAt", title: "Изменено", width: "w-[116px]" },
];
