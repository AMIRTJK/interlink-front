import { createId } from "../../common";
import type { TBlock, TBlockPatch } from "../model";

const COPY_SHIFT = 3;

export const patchBlock = (blocks: TBlock[], id: string, patch: TBlockPatch): TBlock[] =>
  blocks.map((block) =>
    // Поля правки приходят из формы этого же типа блока, но связать их
    // с вариантом объединения TypeScript не может.
    block.id === id ? ({ ...block, ...patch } as TBlock) : block,
  );

export const removeBlock = (blocks: TBlock[], id: string) =>
  blocks.filter((block) => block.id !== id);

export const moveBlock = (blocks: TBlock[], id: string, step: -1 | 1): TBlock[] => {
  const index = blocks.findIndex((block) => block.id === id);
  const block = blocks[index];
  const target = index + step;
  if (!block || target < 0 || target >= blocks.length) return blocks;
  return blocks.toSpliced(index, 1).toSpliced(target, 0, block);
};

/** Копия встаёт следом; свободная — со сдвигом, чтобы не накрыть исходный блок. */
export const copyBlock = (source: TBlock): TBlock => {
  const { placement } = source;
  return {
    ...source,
    id: createId(),
    placement: placement && {
      ...placement,
      x: Math.min(100 - placement.width, placement.x + COPY_SHIFT),
      y: Math.min(100 - COPY_SHIFT, placement.y + COPY_SHIFT),
    },
  };
};

export const insertAfter = (blocks: TBlock[], sourceId: string, copy: TBlock): TBlock[] =>
  blocks.toSpliced(blocks.findIndex((block) => block.id === sourceId) + 1, 0, copy);
