import { useMemo } from "react";
import { useHrSettingsStorage } from "../../Settings/storage";
import { BASE_ORDER_TYPES, findOrderType, type IOrderType } from "../catalog";

/** Каталог из ТЗ и виды, добавленные в «Настройки HR» → «Справочники». */
export const useOrderTypes = (): readonly IOrderType[] => {
  const { dictionaries } = useHrSettingsStorage();
  return useMemo(
    () => [
      ...BASE_ORDER_TYPES,
      ...dictionaries.orderTypes
        .filter(({ name }) => !findOrderType(BASE_ORDER_TYPES, name))
        .map(
          ({ id, name }): IOrderType => ({
            id: `custom-${id}`,
            name,
            title: name,
            tone: "slate",
            aliases: [],
          }),
        ),
    ],
    [dictionaries],
  );
};
