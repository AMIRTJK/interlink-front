import { useState } from "react";
import { Modal } from "antd";
import { ExternalLink, Mail, ChevronDown, X } from "lucide-react";
import { AppRoutes } from "@shared/config";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";

// Модалка с исходным письмом при «Ответить»/«Перенаправить». Заменила
// аккордеон над редактором; данные приходят через navigate state или из
// сохранённой связи с входящим.

const BODY_CLAMP_MIN_LENGTH = 200;

const PRIORITY_STYLE: Record<string, { label: string; className: string }> = {
  high: {
    label: "Высокая",
    className: "bg-rose-50! text-rose-700! border-rose-100! dark:bg-rose-900/35! dark:text-rose-400! dark:border-rose-800/50!",
  },
  middle: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  medium: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  normal: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  low: {
    label: "Низкая важность",
    className: "bg-slate-50! text-slate-600! border-slate-200! dark:bg-th-base! dark:text-slate-300! dark:border-th-high!",
  },
};

const getInitials = (name: string) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (
    parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)
  ).toUpperCase();
};

// Декодируем HTML-сущности (&nbsp;, &amp;, &lt; и т.д.) в обычный текст.
// Без этого после вырезания тегов в тексте письма остаётся сырой «&nbsp;».
const decodeHtmlEntities = (html: string): string => {
  if (typeof document === "undefined") return html;
  const el = document.createElement("textarea");
  el.innerHTML = html;
  return el.value;
};

interface IProps {
  open: boolean;
  onClose: () => void;
  mode: "reply" | "forward";
  sender: string;
  date: string;
  inboundNumber: string;
  subject: string;
  body?: string | null;
  sourceId?: string | number;
  priority?: string;
}

export const OriginalLetterModal = ({
  open,
  onClose,
  mode,
  sender,
  date,
  inboundNumber,
  subject,
  body,
  sourceId,
  priority,
}: IProps) => {
  const [showFullText, setShowFullText] = useState(false);

  const title = mode === "reply" ? "Исходное письмо" : "Перенаправляемое письмо";
  const bodyText = decodeHtmlEntities((body || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  const priorityInfo = PRIORITY_STYLE[priority || "low"];

  const handleOpen = () => {
    if (sourceId == null) return;
    window.open(
      AppRoutes.INTERNAL_INCOMING_SHOW.replace(":id", String(sourceId)),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      centered
      width={560}
      styles={{ container: { padding: 0, background: "transparent", boxShadow: "none" } }}
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50 dark:bg-th-raised dark:border-amber-800/50 shadow-xl px-7 py-6 flex flex-col gap-5 text-left">
        <div className="flex items-start justify-between gap-3 pb-5 border-b border-amber-200/70 dark:border-amber-800/40">
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2 text-lg font-semibold text-amber-800 dark:text-amber-400">
              <Mail size={16} />
              {title}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">Только для просмотра</span>
          </div>
          <div className="flex items-center gap-1.5">
            <If is={sourceId != null}>
              <button
                type="button"
                onClick={handleOpen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 text-sm font-medium hover:bg-amber-100 dark:hover:bg-amber-900/35 transition-colors cursor-pointer"
              >
                <ExternalLink size={14} />
                Открыть
              </button>
            </If>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-amber-100 dark:hover:bg-amber-900/35 transition-colors cursor-pointer dark:hover:text-slate-300"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 m-0">
          {subject || "Без темы"}
        </h3>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
            {getInitials(sender)}
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-sm text-slate-500 dark:text-slate-400">Отправитель</span>
            <span className="text-base font-medium text-slate-800 dark:text-slate-100 truncate">{sender}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-slate-500 dark:text-slate-400">Дата</span>
            <span className="text-base text-slate-800 dark:text-slate-100">{date}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-sm text-slate-500 dark:text-slate-400">Вх. номер</span>
            <span className="text-base text-slate-800 dark:text-slate-100">{inboundNumber}</span>
          </div>
        </div>

        <span
          className={cn(
            "w-fit px-3 py-1 rounded-full text-sm font-medium border",
            priorityInfo?.className || "bg-slate-50! text-slate-600! border-slate-200! dark:bg-th-base! dark:text-slate-300! dark:border-th-high!",
          )}
        >
          {priorityInfo?.label || "Низкая важность"}
        </span>

        <div className="flex flex-col gap-2 pt-5 border-t border-amber-200/70 dark:border-amber-800/40">
          <span className="text-sm text-slate-500 dark:text-slate-400">Текст письма</span>
          <If is={!!bodyText}>
            <p
              className={cn(
                "text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line m-0",
                !showFullText && "line-clamp-6",
              )}
            >
              {bodyText}
            </p>
            <If is={!showFullText && bodyText.length > BODY_CLAMP_MIN_LENGTH}>
              <button
                type="button"
                onClick={() => setShowFullText(true)}
                className="flex items-center gap-1 w-fit text-sm font-medium text-amber-700 dark:text-amber-400 hover:text-amber-900 transition-colors cursor-pointer"
              >
                Показать полностью
                <ChevronDown size={14} />
              </button>
            </If>
          </If>
          <If is={!bodyText}>
            <p className="text-sm text-slate-400 italic m-0">Текст недоступен</p>
          </If>
        </div>
      </div>
    </Modal>
  );
};
