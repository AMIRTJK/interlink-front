import type { IHrDocument } from "@entities/hr";
import { _axios, ApiRoutes } from "@shared/api";
import { toast } from "@shared/lib/toast";

/** Скачивает файл через API: ручка требует токен, обычная ссылка не сработает. */
export const downloadHrDocument = async ({ id, original_name, title }: IHrDocument) => {
  try {
    const { data } = await _axios.get<Blob>(
      ApiRoutes.DOWNLOAD_HR_DOCUMENT.replace(":id", String(id)),
      { responseType: "blob" },
    );
    const objectUrl = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = original_name || title;
    link.click();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error("Не удалось скачать документ сотрудника", error);
    toast.error("Не удалось скачать документ");
  }
};
