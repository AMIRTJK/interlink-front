import { FilterType, IFilterItem } from "../FiltersContainer";
import dayjs from "dayjs";

export const transformFilterValues = (
  rawValues: Record<string, unknown>,
  filters: IFilterItem[]
): Record<string, unknown> => {
  return Object.entries(rawValues).reduce(
    (acc, [key, rawValue]) => {
      const filter = filters.find((f) => f.name === key);

      if (!filter) {
        acc[key] = rawValue;
        return acc;
      }

      const { transform, options, type, rangeNames } = filter;

      if (
        (type === FilterType.DATE || type === FilterType.DATE_RANGE) &&
        rangeNames
      ) {
        // Очищенное поле приходит как null: границы диапазона тоже снимаем.
        const [from, to] = Array.isArray(rawValue) ? rawValue : [];
        acc[rangeNames[0]] = from ? dayjs(from).format("YYYY-MM-DD") : undefined;
        acc[rangeNames[1]] = to ? dayjs(to).format("YYYY-MM-DD") : undefined;
        acc[key] = undefined;
        return acc;
      }

      switch (true) {
        case typeof transform === "function":
          acc[key] = transform(rawValue, options);
          break;

        case !!options && typeof rawValue === "string": {
          const matchedOption = options.find((o) => o.label === rawValue);
          acc[key] = matchedOption ? matchedOption.value : rawValue;
          break;
        }

        default:
          acc[key] = rawValue;
          break;
      }

      return acc;
    },
    {} as Record<string, unknown>
  );
};
