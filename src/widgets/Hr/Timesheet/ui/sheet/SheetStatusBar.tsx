import { Check, Shield, ShieldCheck } from "lucide-react";
import { cn } from "@shared/lib";
import { NO_API_LABEL, type TSheetStatus } from "../../model";
import { INK, MUTED, TEXT } from "../common/classes";

const getText = (status: TSheetStatus | null, isMerged: boolean) => {
  const readOnly = "Документ доступен только для просмотра, печати и выгрузки.";
  if (status === "approved") return { title: "Табель закрыт", text: readOnly };
  if (status === "submitted") return { title: "Табель на подтверждении", text: readOnly };
  return isMerged
    ? {
        title: "Сводный табель собирается",
        text: "Итоги обновляются по мере заполнения табелей подразделений.",
      }
    : {
        title: "Табель заполняется",
        text: status
          ? "После отправки табель закрывается для правок."
          : `Отметки сохраняются сразу. Отправка на подпись: ${NO_API_LABEL}.`,
      };
};

interface IProps {
  status: TSheetStatus | null;
  isMerged: boolean;
}

export const SheetStatusBar = ({ status, isMerged }: IProps) => {
  const isClosed = status === "approved";
  const { title, text } = getText(status, isMerged);

  return (
    <div
      data-print-hide
      className="ui-glass-overlay sticky bottom-2 z-10 mt-6 flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white/95 px-4 py-3 shadow-sm dark:border-th-high/50 dark:bg-th-raised/95 lg:px-8"
    >
      {isClosed ? (
        <ShieldCheck className={cn("size-5 shrink-0", INK)} />
      ) : (
        <Shield className={cn("size-5 shrink-0", MUTED)} />
      )}
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-semibold", TEXT)}>{title}</p>
        <p className={cn("truncate text-xs", MUTED)}>{text}</p>
      </div>
      {isClosed && (
        <span className={cn("flex items-center gap-1.5 text-sm font-semibold", INK)}>
          <Check className="size-4" />
          Закрыт
        </span>
      )}
    </div>
  );
};
