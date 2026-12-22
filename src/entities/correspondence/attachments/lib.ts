import { ApiRoutes, _axios } from "@shared/api";
import { getEnvVar } from "@shared/config";
import { toast } from "@shared/lib";
import { getResponseStatus } from "../signatureVersions/lib";
import type { AttachedFile, IServerAttachment } from "./model";

export const formatFileSize = (bytes: number): string =>
  bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} МБ`
    : `${(bytes / 1024).toFixed(0)} КБ`;

export const mapServerAttachment = (
  raw: IServerAttachment | null | undefined,
  correspondenceId?: string | number,
): AttachedFile => {
  const name = raw?.original_name || raw?.name || "Файл";
  const size = Number(raw?.size);
  const id = String(raw?.id ?? name);

  let previewUrl = raw?.preview_url || raw?.previewUrl || undefined;
  let downloadUrl = raw?.download_url || raw?.downloadUrl || undefined;

  if (correspondenceId && raw?.id) {
    const baseDownloadUrl = ApiRoutes.DOWNLOAD_INTERNAL_ATTACHMENT.replace(
      ":correspondenceId",
      String(correspondenceId),
    ).replace(":attachmentId", String(raw.id));
    if (!downloadUrl) {
      downloadUrl = baseDownloadUrl;
    }
    if (!previewUrl) {
      previewUrl = `${baseDownloadUrl}?inline=1`;
    }
  }

  return {
    id,
    name,
    size: Number.isFinite(size) && size > 0 ? formatFileSize(size) : "",
    type: name.split(".").pop()?.toUpperCase() ?? "FILE",
    url: raw?.url || downloadUrl || undefined,
    previewUrl,
    downloadUrl,
  };
};

const toAbsoluteUrl = (url: string): string => {
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  const apiHost = (getEnvVar("VITE_API_URL") || "").replace(/\/+$/, "");
  return `${apiHost}/${url.replace(/^\/+/, "")}`;
};

const clickDownloadLink = (href: string, name: string, newTab = false) => {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  if (newTab) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadAttachment = async (file: AttachedFile): Promise<void> => {
  const targetUrl = file.downloadUrl || file.url;
  if (!targetUrl) return;

  if (file.file) {
    clickDownloadLink(file.downloadUrl || file.url || "", file.name);
    return;
  }

  if (!targetUrl.includes("/api/")) {
    clickDownloadLink(toAbsoluteUrl(targetUrl), file.name, true);
    return;
  }

  try {
    const response = await _axios.get(toAbsoluteUrl(targetUrl), {
      responseType: "blob",
    });
    const blob = new Blob([response.data], {
      type: String(response.headers["content-type"] || "application/octet-stream"),
    });
    const href = window.URL.createObjectURL(blob);
    clickDownloadLink(href, file.name);
    window.URL.revokeObjectURL(href);
  } catch (err) {
    const status = getResponseStatus(err);
    if (status === 403) {
      toast.error("Нет доступа к скачиванию вложения");
    } else if (status === 404) {
      toast.error("Вложение или файл не найден");
    } else {
      toast.error("Не удалось скачать вложение");
    }
  }
};

export const CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE =
  "Не удалось загрузить предпросмотр файла или файл отсутствует. Попробуйте скачать файл.";

/**
 * `objectUrl` — готовая blob-ссылка на локальный файл. Без неё ссылка
 * создаётся здесь и никем не освобождается: из рендера вызывайте
 * `useAttachmentPreviewFile`, он сам создаёт и отзывает ссылку.
 */
export const createApiFileFromAttachedFile = (
  file?: AttachedFile | null,
  objectUrl?: string,
) => {
  if (!file) return null;
  const name = file.name || "";
  const ext = name.split(".").pop()?.toLowerCase() || "";

  let previewUrl = "";
  let downloadUrl = "";

  if (file.file) {
    previewUrl = objectUrl ?? URL.createObjectURL(file.file);
    downloadUrl = previewUrl;
  } else if (file.previewUrl || file.downloadUrl) {
    previewUrl = toAbsoluteUrl(file.previewUrl || file.downloadUrl || "");
    downloadUrl = toAbsoluteUrl(file.downloadUrl || file.previewUrl || "");
  } else if (file.url) {
    previewUrl = toAbsoluteUrl(file.url);
    downloadUrl = previewUrl;
  }

  return {
    id: Math.floor(Math.random() * 1000000),
    folder_id: null,
    original_name: name,
    stored_name: name,
    extension: ext,
    mime: file.file?.type || "",
    type: file.type || ext.toUpperCase(),
    size: file.file?.size || 0,
    is_starred: false,
    meta: null,
    download_url: downloadUrl,
    preview_url: previewUrl,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
};
