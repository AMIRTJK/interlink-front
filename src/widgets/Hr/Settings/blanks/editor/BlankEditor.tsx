import { ArrowLeft, Save } from "lucide-react";
import { cn, toast } from "@shared/lib";
import {
  PRIMARY_BUTTON_CLASS,
  scrollToTop,
  SECONDARY_BUTTON_CLASS,
  useReportDirty,
} from "../../common";
import type { IBlank } from "../model";
import { BlankFields } from "./BlankFields";
import { BlocksPanel } from "./BlocksPanel";
import { EditorCanvas } from "./EditorCanvas";
import { useBlankDraft } from "./useBlankDraft";

interface IProps {
  initial: IBlank;
  /** Вернёт `false`, если записать не удалось: правки остаются в редакторе. */
  onSave: (blank: IBlank) => boolean;
  onBack: () => void;
  onDirtyChange: (isDirty: boolean) => void;
}

export const BlankEditor = ({ initial, onSave, onBack, onDirtyChange }: IProps) => {
  const editor = useBlankDraft(initial, onSave);
  const { draft, isDirty } = editor;
  const hasName = draft.name.trim() !== "";
  useReportDirty(isDirty, onDirtyChange);

  const handleSave = () => {
    if (editor.save()) toast.success("Бланк сохранён в этом браузере");
  };

  const status = !isDirty
    ? "Изменений нет"
    : hasName
      ? "Есть несохранённые изменения"
      : "Есть несохранённые изменения — укажите название";

  return (
    <div ref={scrollToTop} className="scroll-mt-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className={cn(SECONDARY_BUTTON_CLASS, "border-transparent! bg-transparent!")}
        >
          <ArrowLeft size={14} aria-hidden />
          К реестру
        </button>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <span role="status" className="text-xs text-slate-600 dark:text-slate-300">
            {status}
          </span>
          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty || !hasName}
            className={PRIMARY_BUTTON_CLASS}
          >
            <Save size={14} aria-hidden />
            Сохранить бланк
          </button>
        </div>
      </div>
      {/* На узком экране лист стоит между свойствами и блоками: раскрытие блока
          ниже не сдвигает лист под пальцем. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <BlankFields blank={draft} onChange={editor.patch} />
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <EditorCanvas editor={editor} />
        </div>
        <BlocksPanel editor={editor} />
      </div>
    </div>
  );
};
