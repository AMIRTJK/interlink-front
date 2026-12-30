import { useState } from "react";
import { DOCUMENT_CATEGORIES, type IDocumentType, type TDocumentCategoryId } from "../catalog";
import { BATCH_MAX } from "../model";

export type TCategoryFilter = TDocumentCategoryId | "all";

export interface ICategoryOption {
  id: TCategoryFilter;
  label: string;
  count: number;
}

const normalize = (text: string) => text.trim().toLowerCase().replace(/ё/g, "е");

/** Поиск, категория и выбор в каталоге. Выбор от поиска и категории не зависит. */
export const useCatalogSelection = (types: IDocumentType[]) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<TCategoryFilter>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const words = normalize(search).split(/\s+/).filter(Boolean);
  const found = types.filter(({ name, description }) => {
    const text = normalize(`${name} ${description}`);
    return words.every((word) => text.includes(word));
  });

  const categories: ICategoryOption[] = [
    { id: "all", label: "Все документы", count: found.length },
    ...DOCUMENT_CATEGORIES.filter(({ id }) => types.some(({ categoryId }) => categoryId === id)).map(
      ({ id, label }) => ({
        id,
        label,
        count: found.filter(({ categoryId }) => categoryId === id).length,
      }),
    ),
  ];

  const toggle = (id: string) =>
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      return current.length < BATCH_MAX ? [...current, id] : current;
    });

  return {
    search,
    setSearch,
    category,
    setCategory,
    categories,
    visible: found.filter(({ categoryId }) => category === "all" || categoryId === category),
    foundCount: found.length,
    /** В порядке выбора: в нём же документы получат номера. */
    selected: selectedIds.flatMap((id) => types.find((type) => type.id === id) ?? []),
    selectedIds,
    isLimitReached: selectedIds.length >= BATCH_MAX,
    toggle,
    clear: () => setSelectedIds([]),
  };
};
