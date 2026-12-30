import { ArrowLeft, LayoutTemplate, ListChecks, PenLine, Plus, type LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { CARD_CLASS, scrollToTop, SECONDARY_BUTTON_CLASS } from "../common";
import { BLANK_KIND_LABELS, BLANK_KINDS, type TBlankKind } from "./model";

interface IProps {
  onBack: () => void;
  /** Без вида — чистый лист. */
  onPick: (kind?: TBlankKind) => void;
}

const PRESETS: Record<TBlankKind, { icon: LucideIcon; description: string; color: string }> = {
  letterhead: {
    icon: LayoutTemplate,
    description: "Шапка документа: логотип, название и контакты организации.",
    color: "from-th-accent-700 to-th-accent-500",
  },
  requisites: {
    icon: ListChecks,
    description: "Блок реквизитов, который вставляется внизу договора или справки.",
    color: "from-teal-700 to-cyan-600",
  },
  signature: {
    icon: PenLine,
    description: "Должность, место для подписи и расшифровка.",
    color: "from-violet-700 to-violet-500",
  },
};

export const CreateBlank = ({ onBack, onPick }: IProps) => (
  <div ref={scrollToTop} className="scroll-mt-5 space-y-4">
    <button
      type="button"
      onClick={onBack}
      className={cn(SECONDARY_BUTTON_CLASS, "border-transparent! bg-transparent!")}
    >
      <ArrowLeft size={14} aria-hidden />
      К реестру
    </button>
    <div>
      <h3 className="text-lg font-semibold">Что будем создавать?</h3>
      <p className="text-[13px] text-slate-600 dark:text-slate-300">
        Выберите заготовку — её можно полностью изменить в редакторе.
      </p>
    </div>
    <div className="grid gap-4 md:grid-cols-3">
      {BLANK_KINDS.map((kind) => {
        const { icon: Icon, description, color } = PRESETS[kind];
        return (
          <button
            key={kind}
            type="button"
            onClick={() => onPick(kind)}
            className={cn(
              CARD_CLASS,
              "cursor-pointer p-5 text-left outline-th-accent-500 transition-[border-color,box-shadow] hover:border-th-accent-500/60 hover:shadow-md focus-visible:outline-2",
            )}
          >
            <span
              className={cn(
                "mb-4 grid size-11 place-items-center rounded-2xl bg-linear-to-br text-white",
                color,
              )}
            >
              <Icon size={19} aria-hidden />
            </span>
            <span className="block text-[15px] font-semibold">{BLANK_KIND_LABELS[kind]}</span>
            <span className="mt-1 block text-[13px] leading-5 text-slate-600 dark:text-slate-300">
              {description}
            </span>
          </button>
        );
      })}
    </div>
    <button type="button" onClick={() => onPick()} className={cn(SECONDARY_BUTTON_CLASS, "h-9!")}>
      <Plus size={14} aria-hidden />
      Начать с чистого листа
    </button>
  </div>
);
