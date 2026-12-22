import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Download, Eye } from "lucide-react";
import type { Message, MessageAttachment } from "../../model";
import {
  getAttachmentBubbleStyle,
  getAttachmentIcon,
} from "../../lib/chatHelpers";
import { VoiceBubble } from "./VoiceBubble";
import { AttachmentStatusBadge } from "./AttachmentStatusBadge";
import { AttachmentImageViewer } from "./attachments/AttachmentImageViewer";
import { downloadAttachment } from "./attachments/downloadAttachment";
import { Tooltip } from "@shared/ui";

interface IProps {
  attachments: MessageAttachment[];
  isMe: boolean;
  isDark: boolean;
  /** Наведение ловит вся группа сообщения — свечение общее для всех вложений. */
  isHovered?: boolean;
  isTargetHighlighted?: boolean;
  /**
   * Статус доставки на пузыре вложения. `undefined` — не показывать: у чужих
   * сообщений его нет, а у своих с подписью он уже стоит в строке времени.
   */
  status?: NonNullable<Message["status"]>;
  /** Локализованная подпись состояния отправки. */
  sendingLabel: string;
}

// Вложения сообщения. Файлы приватные: превью картинок разрешено в blob-URL,
// просмотр полноразмерного фото в модалке по центру экрана через React Portal и скачивание с токеном.

export const MessageAttachments = ({
  attachments,
  isMe,
  isDark,
  isHovered = false,
  isTargetHighlighted,
  status,
  sendingLabel,
}: IProps) => {
  const [selectedImage, setSelectedImage] = useState<MessageAttachment | null>(
    null,
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    if (selectedImage) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage]);

  if (!attachments.length) return null;

  return (
    <>
      {attachments.map((attachment, index) => {
        const key = attachment.attachmentId ?? `${attachment.name}-${index}`;

        if (attachment.type === "voice") {
          return (
            <VoiceBubble
              key={key}
              duration={attachment.duration || 1}
              attachmentId={attachment.attachmentId}
              mimeType={attachment.mimeType}
              isMe={isMe}
              isDark={isDark}
              isHovered={isHovered}
              isTargetHighlighted={isTargetHighlighted}
              status={status}
              sendingLabel={sendingLabel}
            />
          );
        }

        const isImage = attachment.type === "image" && Boolean(attachment.preview);
        // Пока сообщение не отправлено, вложения на бэкенде ещё нет: скачивание
        // ушло бы за несуществующий файл и вернуло ошибку. Просмотр картинки при
        // этом работает — он идёт из локального превью.
        const isPending = status === "pending";
        const cornerRadiusClass = `chat-bubble rounded-2xl ${isMe ? "rounded-br-md" : "rounded-bl-md"}`;

        return (
          <div
            key={key}
            className={`mb-1.5 transition-all duration-200 ease-in-out ${cornerRadiusClass} ${
              !isImage ? "overflow-hidden" : ""
            } ${
              isTargetHighlighted
                ? "ring-2 ring-[rgb(var(--th-accent-rgb))] scale-[1.02] shadow-[0_0_24px_rgb(var(--th-accent-2-rgb)/0.85)] animate-pulse"
                : ""
            }`}
            style={getAttachmentBubbleStyle({
              isImage,
              isMe,
              isDark,
              isHovered,
              isTargetHighlighted,
            })}
          >
            {isImage ? (
              <div className={`relative group cursor-pointer overflow-hidden isolate ${cornerRadiusClass}`}>
                <img
                  src={attachment.preview}
                  alt={attachment.name}
                  loading="lazy"
                  decoding="async"
                  onClick={() => setSelectedImage(attachment)}
                  className={`block max-w-[260px] max-h-56 object-cover transition-all duration-300 group-hover:scale-105 ${cornerRadiusClass}`}
                />
                <div
                  onClick={() => setSelectedImage(attachment)}
                  className={`absolute inset-0 bg-[var(--th-scrim)] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3.5 ${cornerRadiusClass}`}
                >
                  <Tooltip title="Просмотреть">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(attachment);
                      }}
                      aria-label="Просмотреть изображение"
                      className="w-10 h-10 rounded-full bg-[rgb(var(--th-on-accent-rgb)/0.2)] hover:bg-[rgb(var(--th-on-accent-rgb)/0.35)] text-[var(--th-on-accent)] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-lg cursor-pointer"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </Tooltip>
                  <Tooltip title="Скачать">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAttachment(attachment);
                      }}
                      aria-label="Скачать изображение"
                      className="w-10 h-10 rounded-full bg-[rgb(var(--th-on-accent-rgb)/0.2)] hover:bg-[rgb(var(--th-on-accent-rgb)/0.35)] text-[var(--th-on-accent)] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-lg cursor-pointer disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-default"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </Tooltip>
                </div>
                {/* Статус кладём после слоя с кнопками: тот перекрыл бы его при
                    наведении, а состояние отправки видно быть должно всегда. */}
                {status && (
                  <AttachmentStatusBadge
                    variant="overlay"
                    status={status}
                    sendingLabel={sendingLabel}
                  />
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={isPending}
                onClick={() => downloadAttachment(attachment)}
                aria-label={`Скачать ${attachment.name}`}
                className="flex items-center gap-2.5 px-3.5 py-2.5 min-w-[200px] text-left w-full cursor-pointer disabled:cursor-default"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    isMe
                      ? "bg-[rgb(var(--th-bubble-out-on-rgb)/0.2)] text-[var(--th-bubble-out-text)]"
                      : "bg-[var(--th-accent-soft-strong)] text-[var(--th-accent-text)]"
                  }`}
                >
                  {getAttachmentIcon(attachment.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-semibold truncate ${
                      isMe ? "text-[var(--th-bubble-out-text)]" : "text-[var(--th-text)]"
                    }`}
                  >
                    {attachment.name}
                  </p>
                  <p
                    className={`text-[10px] flex items-center gap-1.5 ${
                      isMe
                        ? "text-[var(--th-bubble-out-text-muted)]"
                        : "text-[var(--th-text-muted)]"
                    }`}
                  >
                    <span className="truncate">{attachment.size}</span>
                    {status && (
                      <AttachmentStatusBadge
                        status={status}
                        sendingLabel={sendingLabel}
                        isMe={isMe}
                      />
                    )}
                  </p>
                </div>
                <Download
                  className={`w-4 h-4 flex-shrink-0 ${
                    isMe
                      ? "text-[var(--th-bubble-out-text-muted)]"
                      : "text-[var(--th-accent-text)]"
                  }`}
                />
              </button>
            )}
          </div>
        );
      })}

      {createPortal(
        <AttachmentImageViewer
          selectedImage={selectedImage}
          onClose={() => setSelectedImage(null)}
          onDownload={downloadAttachment}
        />,
        document.body,
      )}
    </>
  );
};
