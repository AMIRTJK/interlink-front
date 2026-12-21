import { useMemo, useSyncExternalStore } from "react";

import type { AttachedFile } from "../types";

import { createApiFileFromAttachedFile } from "./attachments";

const getServerSnapshot = () => null;

const createBlobUrlStore = (blob?: File) => {
  let url: string | null = null;
  return {
    subscribe(onStoreChange: () => void) {
      if (!blob) return () => {};
      url = URL.createObjectURL(blob);
      onStoreChange();
      return () => {
        if (url) {
          URL.revokeObjectURL(url);
          url = null;
        }
      };
    },
    getSnapshot: () => url,
  };
};

/**
 * Файл для `FilePreviewModal` из вложения письма. Объект стабилен между
 * рендерами (иначе превью перезагружается на каждый рендер), а blob-ссылка
 * на локальный файл отзывается при смене вложения и закрытии превью.
 */
export const useAttachmentPreviewFile = (attachment?: AttachedFile | null) => {
  const blob = attachment?.file;
  const store = useMemo(() => createBlobUrlStore(blob), [blob]);
  const objectUrl = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );

  return useMemo(() => {
    if (!attachment) return null;
    if (!attachment.file) return createApiFileFromAttachedFile(attachment);
    if (!objectUrl) return null;
    return createApiFileFromAttachedFile(attachment, objectUrl);
  }, [attachment, objectUrl]);
};
