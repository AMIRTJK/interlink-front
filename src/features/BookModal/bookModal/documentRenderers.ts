import { sanitizeHtml, readSpreadsheet } from "@shared/lib";

export const renderDOCXBuffer = async (data: ArrayBuffer): Promise<string> => {
  const { default: mammoth } = await import("mammoth");
  const result = await mammoth.convertToHtml({ arrayBuffer: data });
  return (
    sanitizeHtml(result.value) ||
    "<p style='text-align:center'>Пустой документ или не удалось распознать содержимое</p>"
  );
};

export const renderXLSBuffer = async (data: ArrayBuffer): Promise<string> => {
  const [firstSheet] = await readSpreadsheet(data);
  if (firstSheet) return firstSheet.html;
  return "<p>Пустой Excel файл</p>";
};
