import dayjs from "dayjs";
import { createId } from "../common";
import type { IBlank, TBlankKind } from "./model";

export type TBlankKindFilter = TBlankKind | "all";
export type TBlanksView = "cards" | "registry";

export interface IBlanksListState {
  search: string;
  kind: TBlankKindFilter;
  view: TBlanksView;
  selectedId: string | null;
}

export const INITIAL_LIST_STATE: IBlanksListState = {
  search: "",
  kind: "all",
  view: "cards",
  selectedId: null,
};

export const filterBlanks = (blanks: IBlank[], { search, kind }: IBlanksListState) => {
  const query = search.trim().toLowerCase();
  return blanks.filter(
    (blank) =>
      (kind === "all" || blank.kind === kind) &&
      (!query || blank.name.toLowerCase().includes(query)),
  );
};

export const formatUpdatedAt = (updatedAt: string) => {
  const date = dayjs(updatedAt);
  return updatedAt && date.isValid() ? `Изменён ${date.format("DD.MM.YYYY")}` : "Не изменялся";
};

export const putBlank = (blanks: IBlank[], saved: IBlank) =>
  blanks.some((blank) => blank.id === saved.id)
    ? blanks.map((blank) => (blank.id === saved.id ? saved : blank))
    : [saved, ...blanks];

export const createBlankCopy = (source: IBlank): IBlank => ({
  ...source,
  id: createId(),
  name: `${source.name} — копия`,
  isActive: false,
  updatedAt: new Date().toISOString(),
});

export const insertCopy = (blanks: IBlank[], sourceId: string, copy: IBlank) => {
  const index = blanks.findIndex((blank) => blank.id === sourceId);
  return index < 0 ? [copy, ...blanks] : blanks.toSpliced(index + 1, 0, copy);
};

/** Блоки меняются только копированием, поэтому нетронутые совпадают по ссылке. */
export const isSameBlank = (a: IBlank, b: IBlank) =>
  a === b ||
  (a.name.trim() === b.name.trim() &&
    a.kind === b.kind &&
    a.theme === b.theme &&
    a.isActive === b.isActive &&
    a.blocks.length === b.blocks.length &&
    a.blocks.every((block, index) => {
      const other = b.blocks[index];
      return block === other || JSON.stringify(block) === JSON.stringify(other);
    }));
