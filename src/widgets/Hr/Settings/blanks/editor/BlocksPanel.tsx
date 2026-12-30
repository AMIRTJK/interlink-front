import { cn } from "@shared/lib";
import { CARD_CLASS, HINT_CLASS } from "../../common";
import { BLOCK_LABELS, type TBlockType } from "../model";
import { BLOCK_ICONS } from "./blockIcons";
import { BlockItem } from "./BlockItem";
import type { TBlankDraft } from "./useBlankDraft";

const BLOCK_TYPES: readonly TBlockType[] = ["text", "image", "requisites", "line", "signature"];

/** Кнопки добавления и список блоков листа. */
export const BlocksPanel = ({ editor }: { editor: TBlankDraft }) => {
  const { blocks } = editor.draft;
  return (
    <div className="min-w-0 space-y-3">
      <section className={cn(CARD_CLASS, "p-4")}>
        <h3 className="mb-2.5 text-[13px] font-medium">Добавить блок</h3>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPES.map((type) => {
            const Icon = BLOCK_ICONS[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => editor.addBlock(type)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-slate-500/5 px-3 text-[13px] text-slate-700 outline-th-accent-500 transition-colors hover:border-th-accent-500/50 hover:text-th-accent-700 focus-visible:outline-2 dark:border-th-high dark:text-slate-200 dark:hover:text-th-accent-400"
              >
                <Icon size={14} aria-hidden />
                {BLOCK_LABELS[type]}
              </button>
            );
          })}
        </div>
      </section>
      {blocks.length > 0 ? (
        <ol className="space-y-3" aria-label="Блоки листа">
          {blocks.map((block, index) => (
            <BlockItem
              key={block.id}
              block={block}
              index={index}
              isLast={index === blocks.length - 1}
              editor={editor}
            />
          ))}
        </ol>
      ) : (
        <p className={cn(HINT_CLASS, "px-1")}>Лист пуст. Добавьте первый блок.</p>
      )}
    </div>
  );
};
