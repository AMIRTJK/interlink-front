import { toast } from "@shared/lib/toast";
import type { IDocumentFile } from "../../model";
import { getFileBlob } from "../../storage";
import { saveBlob } from "../lib";

export const downloadLocalFile = async ({ id, name }: IDocumentFile) => {
  try {
    saveBlob(await getFileBlob(id), name);
  } catch (error) {
    console.error("Не удалось скачать файл документа", error);
    toast.error("Не удалось скачать файл");
  }
};
