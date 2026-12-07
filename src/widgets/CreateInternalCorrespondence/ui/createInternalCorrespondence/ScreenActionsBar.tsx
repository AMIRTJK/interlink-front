import { ArrowLeft, Clock, Eye, Info, Mail, Printer, Save, Send, Undo, X } from "lucide-react";

import { If } from "@shared/ui";

import { cn } from "../../lib/utils";
import type { RecipientOption } from "../../types";

interface IProps {
  onBack: () => void;
  onPreview: () => void;
  onPrint: () => void;
  onOpenDetails: () => void;
  /** Есть только при ответе и перенаправлении. */
  onOpenOriginal?: () => void;
  onSaveClick: () => void;
  onDecline: () => void;
  onCancelSign: () => void;
  onSend: () => void;
  to: RecipientOption[];
  subject: string;
  isSaving: boolean;
  isOldVersionSelected: boolean;
  isSigned?: boolean;
  isAlreadySent: boolean;
  isSending: boolean;
  canDecline: boolean;
  /** Действия, разрешённые динамической ролью пользователя в этом документе */
  canSave: boolean;
  canSend: boolean;
  canCancelSign: boolean;
  allSignaturesSigned: boolean;
  hasDocId: boolean;
}

export const ScreenActionsBar = ({
  onBack,
  onPreview,
  onPrint,
  onOpenDetails,
  onOpenOriginal,
  onSaveClick,
  onDecline,
  onCancelSign,
  onSend,
  to,
  subject,
  isSaving,
  isOldVersionSelected,
  isSigned,
  isAlreadySent,
  isSending,
  canDecline,
  canSave,
  canSend,
  canCancelSign,
  allSignaturesSigned,
  hasDocId,
}: IProps) => (
  <div className="flex items-center justify-between mb-5">
    <div className="flex items-center gap-3">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 cursor-pointer text-sm font-semibold text-slate-500 hover:text-th-accent-600 transition-colors group dark:text-slate-400"
      >
        <ArrowLeft
          size={16}
          className="group-hover:-translate-x-0.5 transition-transform"
        />
        <span>Назад</span>
      </button>
    </div>
    <div className="flex items-center gap-2">
      <button
        onClick={onOpenDetails}
        className="flex items-center cursor-pointer gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-colors dark:text-slate-300 dark:bg-th-raised dark:border-th-high dark:hover:bg-th-high dark:hover:border-th-higher dark:hover:text-slate-200"
      >
        <Info size={15} className="text-slate-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Детали письма</span>
      </button>

      <If is={!!onOpenOriginal}>
        <button
          onClick={onOpenOriginal}
          className="flex items-center cursor-pointer gap-2 px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50"
        >
          <Mail size={15} />
          <span className="hidden sm:inline">Исходное письмо</span>
        </button>
      </If>

      <button
        onClick={onPreview}
        className="flex items-center cursor-pointer gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-colors dark:text-slate-300 dark:bg-th-raised dark:border-th-high dark:hover:bg-th-high dark:hover:border-th-higher dark:hover:text-slate-200"
      >
        <Eye size={15} className="text-slate-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Предварительный просмотр</span>
      </button>

      <button
        onClick={onPrint}
        className="flex items-center cursor-pointer gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-colors dark:text-slate-300 dark:bg-th-raised dark:border-th-high dark:hover:bg-th-high dark:hover:border-th-higher dark:hover:text-slate-200"
      >
        <Printer size={15} className="text-slate-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Печать</span>
      </button>

      <If is={canSave}>
        <button
          onClick={onSaveClick}
          disabled={
            !to.length ||
            !subject.trim() ||
            isSaving ||
            isOldVersionSelected ||
            isSigned ||
            isAlreadySent
          }
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border",
            to.length &&
              subject.trim() &&
              !isSaving &&
              !isOldVersionSelected &&
              !isSigned &&
              !isAlreadySent
              ? "bg-white border-th-accent-200 text-th-accent-600 hover:bg-th-accent-50 dark:bg-th-raised"
              : "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed dark:bg-th-base dark:border-th-high",
          )}
        >
          {isSaving ? (
            <Clock size={15} className="animate-spin" />
          ) : (
            <Save size={15} />
          )}
          <span>Сохранить</span>
        </button>
      </If>

      <If is={canDecline}>
        <button
          type="button"
          onClick={onDecline}
          className="flex items-center gap-2 cursor-pointer px-4 py-2 text-sm font-semibold transition-all border border-red-200 text-red-600 bg-white hover:bg-red-50 rounded-xl dark:bg-th-raised"
        >
          <X size={15} className="text-red-500" />
          <span>Отклонить</span>
        </button>
      </If>

      <If is={isSigned && !isAlreadySent && canCancelSign}>
        <button
          type="button"
          onClick={onCancelSign}
          className="flex items-center gap-2 cursor-pointer px-4 py-2 text-sm font-semibold transition-all border border-red-200 text-red-600 bg-white hover:bg-red-50 rounded-xl dark:bg-th-raised"
        >
          <Undo size={15} />
          <span>Отменить подпись</span>
        </button>
      </If>

      {hasDocId && canSend && (
        <button
          onClick={onSend}
          disabled={
            !to.length ||
            !subject.trim() ||
            !allSignaturesSigned ||
            isSending ||
            isAlreadySent
          }
          className={cn(
            "flex items-center gap-2 cursor-pointer px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-md",
            to.length &&
              subject.trim() &&
              allSignaturesSigned &&
              !isSending &&
              !isAlreadySent
              ? "bg-th-accent-600 text-white hover:bg-th-accent-700 shadow-th-accent-100 active:scale-95"
              : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none dark:bg-th-higher",
          )}
        >
          {isSending ? (
            <Clock size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
          <span>
            {isSending
              ? "Отправка..."
              : isAlreadySent
                ? "Отправлено"
                : "Отправить"}
          </span>
        </button>
      )}
    </div>
  </div>
);
