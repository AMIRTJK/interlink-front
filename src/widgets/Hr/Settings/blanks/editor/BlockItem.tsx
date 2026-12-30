import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { CARD_CLASS, IconButton } from "../../common";
import { BLOCK_LABELS, type TBlock } from "../model";
import { BlockFields } from "./BlockFields";
import { BLOCK_ICONS } from "./blockIcons";
import { BlockPlacement } from "./BlockPlacement";
import { LINE_LABELS } from "./labels";
import { getBlockItemId } from "./geometry";
import type { TBlankDraft } from "./useBlankDraft";

interface IProps {
  block: TBlock;
  index: number;
  isLast: boolean;
  editor: TBlankDraft;
}

const describeBlock = (block: TBlock): string => {
  switch (block.type) {
    case "text":
      return block.text.trim() || "Пустой текст";
    case "image":
      return block.src ? block.fileName || "Файл выбран" : "Файл не выбран";
    case "requisites":
      return `Выбрано полей: ${block.fields.length}`;
    case "line":
      return LINE_LABELS[block.variant];
    case "signature":
      return block.signer.trim() || "Без расшифровки";
  }
};

export const BlockItem = ({ block, index, isLast, editor }: IProps) => {
  const isSelected = editor.selectedId === block.id;
  const Icon = BLOCK_ICONS[block.type];
  return (
    <li
      id={getBlockItemId(block.id)}
      className={cn(CARD_CLASS, "scroll-mt-2", isSelected && "ring-2 ring-th-accent-500")}
    >
      <div className="flex items-center gap-1 p-2">
        <button
          type="button"
          onClick={() => editor.select(isSelected ? null : block.id)}
          aria-pressed={isSelected}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl p-1 text-left outline-th-accent-500 focus-visible:outline-2"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-th-accent-100/70 text-th-accent-700 dark:bg-th-accent-950/50 dark:text-th-accent-400">
            <Icon size={15} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium">
              {index + 1}. {BLOCK_LABELS[block.type]}
            </span>
            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
              {describeBlock(block)}
            </span>
          </span>
        </button>
        <div className="flex shrink-0">
          <IconButton
            label="Поднять"
            icon={<ArrowUp size={15} />}
            onClick={() => editor.moveBlock(block.id, -1)}
            disabled={index === 0}
          />
          <IconButton
            label="Опустить"
            icon={<ArrowDown size={15} />}
            onClick={() => editor.moveBlock(block.id, 1)}
            disabled={isLast}
          />
          <IconButton
            label="Дублировать"
            icon={<Copy size={15} />}
            onClick={() => editor.copyBlock(block)}
          />
          <IconButton
            label="Удалить"
            icon={<Trash2 size={15} />}
            onClick={() => editor.removeBlock(block.id)}
            isDanger
          />
        </div>
      </div>
      {isSelected && (
        <div className="space-y-3 border-t border-zinc-200 p-3 dark:border-th-high/70">
          <BlockPlacement
            block={block}
            onPlace={(placement) => editor.placeBlock(block.id, placement)}
          />
          <BlockFields block={block} onChange={(patch) => editor.changeBlock(block.id, patch)} />
        </div>
      )}
    </li>
  );
};
