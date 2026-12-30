import { Copy, Pencil, TriangleAlert, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { CARD_CLASS, HINT_CLASS, IconButton, SECONDARY_BUTTON_CLASS } from "../../common";
import { BLOCK_LABELS, type IBlank } from "../model";
import { A4Sheet } from "../sheet";
import { BlockFrame } from "./BlockFrame";
import { getBlockItemId, hasOverflow } from "./geometry";
import { SheetMarks } from "./SheetMarks";
import type { TBlankDraft } from "./useBlankDraft";
import { useBlockDrag } from "./useBlockDrag";
import { useBlockRects } from "./useBlockRects";

interface IProps {
  editor: TBlankDraft;
}

/** Во время перетаскивания лист показывает блок на новом месте, черновик ждёт. */
const withPreview = (blank: IBlank, preview: ReturnType<typeof useBlockDrag>["preview"]): IBlank =>
  preview
    ? {
        ...blank,
        blocks: blank.blocks.map((block) =>
          block.id === preview.blockId ? { ...block, placement: preview.placement } : block,
        ),
      }
    : blank;

export const EditorCanvas = ({ editor }: IProps) => {
  const { draft, selectedId, select, placeBlock, copyBlock, removeBlock } = editor;
  const { preview, ...drag } = useBlockDrag(placeBlock);
  const selected = draft.blocks.find((block) => block.id === selectedId);
  const shown = withPreview(draft, preview);
  const rects = useBlockRects(shown.blocks);
  const markedId = preview?.blockId ?? (selected?.placement ? selected.id : null);

  const showInList = (id: string) => {
    const item = document.getElementById(getBlockItemId(id));
    item?.scrollIntoView({ block: "start" });
    item?.querySelector("button")?.focus({ preventScroll: true });
  };

  return (
    <section
      aria-label="Предпросмотр листа"
      className="rounded-2xl border border-zinc-200 bg-slate-500/5 p-3 dark:border-th-high/70 sm:p-4 lg:sticky lg:top-0"
    >
      <h3 className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-600 dark:text-slate-300">
        Живой предпросмотр A4 · перетащите блок в любое место
      </h3>
      <div className={cn(CARD_CLASS, "mb-3 flex min-h-11 items-center gap-1 py-1 pl-3.5 pr-2")}>
        <p className="mr-auto min-w-0 truncate text-xs font-medium">
          {selected ? `Выбран: ${BLOCK_LABELS[selected.type]}` : "Выберите блок на листе"}
        </p>
        {selected && (
          <>
            <button
              type="button"
              onClick={() => showInList(selected.id)}
              className={SECONDARY_BUTTON_CLASS}
            >
              <Pencil size={13} aria-hidden />
              Изменить<span className="hidden sm:inline"> блок</span>
            </button>
            <IconButton
              label="Дублировать блок"
              icon={<Copy size={15} />}
              onClick={() => copyBlock(selected)}
            />
            <IconButton
              label="Удалить блок"
              icon={<Trash2 size={15} />}
              onClick={() => removeBlock(selected.id)}
              isDanger
            />
          </>
        )}
      </div>
      <div className="mx-auto w-[min(100%,max(17rem,calc((100dvh-21rem)*210/297)))]">
        <A4Sheet
          blank={shown}
          renderFrame={(block, index, content) => (
            <BlockFrame
              block={block}
              index={index}
              isSelected={block.id === selectedId}
              isDragging={block.id === preview?.blockId}
              drag={drag}
              onSelect={select}
              onPlace={placeBlock}
            >
              {content}
            </BlockFrame>
          )}
        >
          {markedId && <SheetMarks blockId={markedId} rects={rects} />}
        </A4Sheet>
      </div>
      <div role="status">
        {hasOverflow(rects) && (
          <p className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-amber-800 dark:text-amber-300">
            <TriangleAlert size={14} className="shrink-0" aria-hidden />
            Часть блоков не помещается на лист
          </p>
        )}
      </div>
      <p className={cn(HINT_CLASS, "mt-3 text-center")}>
        Выбранный блок двигают и стрелки клавиатуры: шаг 1 мм, с Shift — 5 мм.
      </p>
    </section>
  );
};
