import { useState } from "react";
import { Loader } from "@shared/ui";
import { getPreviewMime } from "../lib";
import { PreviewMessage } from "./PreviewMessage";
import { useObjectUrlRef } from "./useObjectUrlRef";

interface IViewerProps {
  name: string;
  mime: string;
  blob: Blob;
}

const ImageViewer = ({ name, mime, blob }: IViewerProps) => {
  const ref = useObjectUrlRef(blob, mime);
  const [isBroken, setIsBroken] = useState(false);
  if (isBroken) {
    return (
      <PreviewMessage text="Не удалось показать изображение: файл повреждён. Его можно скачать." />
    );
  }
  return (
    <img
      ref={ref}
      alt={name}
      onError={() => setIsBroken(true)}
      className="h-full w-full rounded-xl object-contain"
    />
  );
};

const PdfViewer = ({ name, mime, blob }: IViewerProps) => {
  const ref = useObjectUrlRef(blob, mime);
  // На телефонах встроенного просмотра PDF обычно нет: рамка осталась бы пустой.
  if (navigator.pdfViewerEnabled === false) {
    return (
      <PreviewMessage text="Этот браузер не показывает PDF на странице. Скачайте файл, чтобы открыть его." />
    );
  }
  return (
    <iframe ref={ref} aria-label={name} className="h-full w-full rounded-xl border-0 bg-white" />
  );
};

interface IProps {
  name: string;
  mime: string;
  blob: Blob | undefined;
  isLoading: boolean;
  onRetry: () => void;
}

/** Содержимое файла во всю высоту родителя: изображение или PDF. */
export const FilePreview = ({ name, mime, blob, isLoading, onRetry }: IProps) => {
  const previewMime = getPreviewMime(name, mime);
  if (!previewMime) {
    return (
      <PreviewMessage text="Файл этого вида нельзя показать на странице. Скачайте его, чтобы открыть." />
    );
  }
  if (isLoading) return <Loader minHeight="240px" />;
  if (!blob) return <PreviewMessage text="Не удалось открыть файл." onRetry={onRetry} />;
  return previewMime === "application/pdf" ? (
    <PdfViewer name={name} mime={previewMime} blob={blob} />
  ) : (
    <ImageViewer name={name} mime={previewMime} blob={blob} />
  );
};
