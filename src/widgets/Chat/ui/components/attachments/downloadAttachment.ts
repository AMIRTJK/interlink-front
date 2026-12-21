import { toast } from "@shared/lib";
import type { MessageAttachment } from "../../../model";
import { chatUrls, downloadPrivateFile } from "../../../api";

/** Скачивание вложения: приватный файл — с токеном, ещё не загруженное — из локального превью. */
export const downloadAttachment = async (attachment: MessageAttachment) => {
  if (attachment.attachmentId) {
    try {
      await downloadPrivateFile(
        chatUrls.attachment(attachment.attachmentId),
        attachment.name,
      );
    } catch {
      toast.error("Не удалось скачать файл");
    }
  } else if (attachment.preview) {
    const link = document.createElement("a");
    link.href = attachment.preview;
    link.download = attachment.name || "image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
