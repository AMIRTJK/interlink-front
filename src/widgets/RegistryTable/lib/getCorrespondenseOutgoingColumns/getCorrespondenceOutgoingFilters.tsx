import { FilterType, IFilterItem } from "@shared/ui";

export const getCorrespondenceOutgoingFilters = (): IFilterItem[] => {
  return [
    {
      type: FilterType.INPUT,
      name: "outgoingNumber",
      placeholder: "Исходящий номер",
    },
    {
      type: FilterType.INPUT,
      name: "incomingNumber",
      placeholder: "Входящий номер",
    },
    {
      type: FilterType.DATE,
      name: "date_range",
      placeholder: ["С даты", "По дату"],
      rangeNames: ["date_from", "date_to"],
    },
    {
      type: FilterType.SELECT,
      name: "sender",
      placeholder: "Отправитель",
      options: [
        { label: "Организация 1", value: 1 },
        { label: "Организация 2", value: 2 },
      ],
    },
  ] as IFilterItem[];
};
