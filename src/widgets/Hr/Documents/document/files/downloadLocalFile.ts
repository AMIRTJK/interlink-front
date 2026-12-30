import { toast } from "@shared/lib/toast";
import type { IDocumentFile } from "../../model";
import type { ISheetStore } from "../../store";
import { saveBlob } from "../lib";

export const downloadLocalFile = async (
  { id, name }: IDocumentFile,
  { getFileBlob }: ISheetStore["repository"],
) => {
  try {
    saveBlob(await getFileBlob(id), name);
  } catch (error) {
    console.error("Не удалось скачать файл документа", error);
    toast.error("Не удалось скачать файл");
  }
};
