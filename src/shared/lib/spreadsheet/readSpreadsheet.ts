import type { CellValue, SheetData } from "read-excel-file/browser";

export interface ISpreadsheetSheet {
  name: string;
  html: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatCell = (value: CellValue | null): string => {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toLocaleDateString("ru-RU");
  return String(value);
};

// Таблицу собираем сами из значений ячеек: так в HTML не попадает ничего,
// кроме экранированного текста, — в отличие от готового sheet_to_html.
const sheetToHtml = (rows: SheetData): string => {
  const body = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(formatCell(cell))}</td>`).join("")}</tr>`,
    )
    .join("");
  return `<table><tbody>${body}</tbody></table>`;
};

/**
 * Читает книгу .xlsx и возвращает листы в виде безопасных HTML-таблиц для превью.
 * Библиотека грузится динамически — она нужна только при открытии таблицы.
 * Старый двоичный формат .xls не поддерживается: такой файл даст ошибку чтения.
 */
export const readSpreadsheet = async (
  data: ArrayBuffer,
): Promise<ISpreadsheetSheet[]> => {
  const { default: readXlsxFile } = await import("read-excel-file/browser");
  const sheets = await readXlsxFile(data);
  return sheets.map(({ sheet, data: rows }) => ({
    name: sheet,
    html: sheetToHtml(rows),
  }));
};
