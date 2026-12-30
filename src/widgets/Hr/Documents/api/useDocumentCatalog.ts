import { useMemo } from "react";
import { useHrSettingsStorage } from "../../Settings/storage";
import { BASE_DOCUMENT_TYPES, type IDocumentType } from "../catalog";

const toKey = (name: string) => name.trim().toLowerCase();

/** Каталог из ТЗ и виды, добавленные в «Настройки HR» → «Справочники». */
export const useDocumentCatalog = (): IDocumentType[] => {
  const { dictionaries } = useHrSettingsStorage();
  return useMemo(() => {
    const known = new Set(BASE_DOCUMENT_TYPES.map(({ name }) => toKey(name)));
    const custom = dictionaries.documentTypes
      .filter(({ name }) => !known.has(toKey(name)))
      .map(
        ({ id, name }): IDocumentType => ({
          id: `custom-${id}`,
          name,
          description: "Вид из справочника настроек. Текст пишется с чистого листа.",
          categoryId: "other",
          format: "a4",
          isRequired: false,
        }),
      );
    return [...BASE_DOCUMENT_TYPES, ...custom];
  }, [dictionaries]);
};
