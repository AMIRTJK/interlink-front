import { useState } from "react";
import { isSameBlank } from "../lib";
import type { IBlank, IPlacement, TBlock, TBlockPatch, TBlockType } from "../model";
import { createBlock } from "../presets";
import { copyBlock, insertAfter, moveBlock, patchBlock, removeBlock } from "./blockActions";

/** Черновик бланка: правки живут здесь и в хранилище попадают только по кнопке. */
export const useBlankDraft = (initial: IBlank, onSave: (blank: IBlank) => boolean) => {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial.blocks[0]?.id ?? null);

  const setBlocks = (change: (blocks: TBlock[]) => TBlock[]) =>
    setDraft((prev) => ({ ...prev, blocks: change(prev.blocks) }));

  const save = () => {
    const next = { ...draft, name: draft.name.trim(), updatedAt: new Date().toISOString() };
    if (!onSave(next)) return false;
    setDraft(next);
    setSaved(next);
    return true;
  };

  return {
    draft,
    isDirty: !isSameBlank(draft, saved),
    save,
    patch: (patch: Partial<IBlank>) => setDraft((prev) => ({ ...prev, ...patch })),
    selectedId,
    select: setSelectedId,
    addBlock: (type: TBlockType) => {
      const block = createBlock(type);
      setBlocks((blocks) => [...blocks, block]);
      setSelectedId(block.id);
    },
    changeBlock: (id: string, patch: TBlockPatch) =>
      setBlocks((blocks) => patchBlock(blocks, id, patch)),
    placeBlock: (id: string, placement: IPlacement | null) =>
      setBlocks((blocks) => patchBlock(blocks, id, { placement })),
    moveBlock: (id: string, step: -1 | 1) => setBlocks((blocks) => moveBlock(blocks, id, step)),
    copyBlock: (block: TBlock) => {
      const copy = copyBlock(block);
      setBlocks((blocks) => insertAfter(blocks, block.id, copy));
      setSelectedId(copy.id);
    },
    removeBlock: (id: string) => {
      setBlocks((blocks) => removeBlock(blocks, id));
      setSelectedId((current) => (current === id ? null : current));
    },
  };
};

export type TBlankDraft = ReturnType<typeof useBlankDraft>;
