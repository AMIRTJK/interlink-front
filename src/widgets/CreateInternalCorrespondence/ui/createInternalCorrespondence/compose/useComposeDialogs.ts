import { useState } from "react";

/** Модалки экрана и экран «Письмо отправлено». */
export const useComposeDialogs = () => {
  const [sent, setSent] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showOriginalLetter, setShowOriginalLetter] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showCancelSignConfirm, setShowCancelSignConfirm] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  // Страницы для предпросмотра — берём из разложенного редактора в момент
  // открытия, чтобы предпросмотр совпадал с холстом 1-в-1.
  const [previewPages, setPreviewPages] = useState<string[]>([]);
  const [previewStamp, setPreviewStamp] = useState<{
    pageIndex: number;
    x: number;
    y: number;
    width: string;
    html?: string;
  } | null>(null);
  return {
    sent,
    setSent,
    showDetails,
    setShowDetails,
    showOriginalLetter,
    setShowOriginalLetter,
    showPreview,
    setShowPreview,
    showCancelSignConfirm,
    setShowCancelSignConfirm,
    showSendConfirm,
    setShowSendConfirm,
    previewPages,
    setPreviewPages,
    previewStamp,
    setPreviewStamp,
  };
};

export type TComposeDialogs = ReturnType<typeof useComposeDialogs>;
