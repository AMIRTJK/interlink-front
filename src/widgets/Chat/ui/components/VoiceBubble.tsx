import React, { useMemo } from "react";
import { Loader2, Square } from "lucide-react";
import { formatDuration } from "../../lib/chatHelpers";
import { getHoverGlow, withHoverGlow } from "../../lib/messageBubbleStyle";
import { AttachmentStatusBadge } from "./AttachmentStatusBadge";
import type { Message } from "../../model";
import { buildBars } from "../../lib/voiceWaveform";
import { useVoicePlayer } from "../../lib/useVoicePlayer";

interface VoiceBubbleProps {
  /** Длительность записи в секундах — запасной источник для шкалы. */
  duration: number;
  /** id вложения на бэкенде: сам файл приватный и берётся с токеном. */
  attachmentId?: number;
  /** MIME записи — ручка скачивания отдаёт octet-stream, плееру этого мало. */
  mimeType?: string;
  isMe: boolean;
  isDark: boolean;
  /** Наведение на сообщение целиком — от него зависит свечение пузыря. */
  isHovered?: boolean;
  isTargetHighlighted?: boolean;
  /**
   * Статус доставки своей записи. `pending` — файл ещё уходит на бэкенд:
   * показываем часы и не даём включить плеер. `undefined` — не показывать.
   */
  status?: NonNullable<Message["status"]>;
  /** Локализованная подпись состояния отправки. */
  sendingLabel: string;
}

export const VoiceBubble: React.FC<VoiceBubbleProps> = ({
  duration,
  attachmentId,
  mimeType,
  isMe,
  isDark,
  isHovered = false,
  isTargetHighlighted,
  status,
  sendingLabel,
}) => {
  const isPending = status === "pending";
  const { playing, isLoading, progress, mediaDuration, handleToggle, handleSeek } =
    useVoicePlayer(attachmentId, mimeType);

  const bars = useMemo(() => buildBars(attachmentId ?? 0), [attachmentId]);

  const totalSeconds =
    mediaDuration > 0 ? mediaDuration : duration > 0 ? duration : 1;

  const playedBars = Math.floor((bars.length * progress) / 100);
  const playedSeconds = Math.min(
    Math.round((totalSeconds * progress) / 100),
    Math.round(totalSeconds),
  );

  return (
    <div
      className={`chat-bubble flex items-center gap-2 px-3 py-2.5 rounded-2xl min-w-[160px] transition-all duration-200 ease-in-out ${
        isMe ? "rounded-br-md" : "rounded-bl-md"
      } ${
        isTargetHighlighted
          ? "ring-2 ring-[rgb(var(--th-accent-rgb))] scale-[1.02] shadow-[0_0_24px_rgb(var(--th-accent-2-rgb)/0.85)] animate-pulse"
          : ""
      }`}
      style={{
        background: isMe
          ? "var(--th-bubble-out-bg)"
          : "var(--th-bubble-in-bg)",
        border: isTargetHighlighted
          ? "2px solid rgb(var(--th-accent-rgb))"
          : isMe
            ? "none"
            : "1px solid var(--th-bubble-in-border)",
        boxShadow: isTargetHighlighted
          ? "0 0 28px rgb(var(--th-accent-2-rgb) / 0.9), 0 0 12px rgb(var(--th-accent-rgb) / 0.8)"
          : withHoverGlow(
              isMe ? "var(--th-bubble-out-shadow)" : "var(--th-bubble-in-shadow)",
              getHoverGlow({ isDark, isHovered, isMe }),
            ),
      }}
    >
      {/* Пока запись не загружена, вложения на бэкенде ещё нет: нажатие ушло бы
          за несуществующий файл и вернуло ошибку, поэтому плеер заблокирован. */}
      <button
        onClick={handleToggle}
        disabled={isLoading || isPending}
        aria-label={
          isPending
            ? sendingLabel
            : playing
              ? "Остановить голосовое сообщение"
              : "Прослушать голосовое сообщение"
        }
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 ease-in-out hover:scale-110 disabled:opacity-60 disabled:hover:scale-100 cursor-pointer ${isMe ? "text-[var(--th-bubble-out-text)]" : "text-[var(--th-text-muted)] hover:text-[var(--th-text)]"}`}
        style={{
          background: isMe
            ? "linear-gradient(135deg, rgb(var(--th-accent-rgb)), rgb(var(--th-accent-3-rgb)))"
            : "var(--th-chip-bg)",
        }}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : playing ? (
          <Square className="w-3 h-3 fill-current" />
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <div className="flex items-center gap-0.5 flex-1">
        {bars.map((h, i) => (
          <div
            key={`vb-${i}`}
            onClick={() => handleSeek(i)}
            className="w-1 rounded-full flex-shrink-0 transition-all cursor-pointer"
            style={{
              height: `${h * 20}px`,
              background:
                i < playedBars
                  ? "linear-gradient(180deg, rgb(var(--th-accent-2-rgb)), rgb(var(--th-accent-3-rgb)))"
                  : isMe
                    ? "rgb(var(--th-bubble-out-on-rgb) / 0.25)"
                    : "rgb(var(--th-overlay-rgb) / 0.2)",
            }}
          />
        ))}
      </div>
      <span
        className={`text-[10px] flex-shrink-0 inline-flex items-center gap-1.5 ${isMe ? "text-[var(--th-bubble-out-text-faint)]" : "text-[var(--th-text-faint)]"}`}
      >
        <span>
          {formatDuration(playing || progress > 0 ? playedSeconds : Math.round(totalSeconds))}
        </span>
        {status && (
          <AttachmentStatusBadge
            status={status}
            sendingLabel={sendingLabel}
            isMe={isMe}
          />
        )}
      </span>
    </div>
  );
};
