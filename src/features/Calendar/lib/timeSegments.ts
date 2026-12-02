export type TTimeSegment = "hour" | "minute";

export interface ITimeParts {
  hour: string;
  minute: string;
}

const SEGMENT_MAX: Record<TTimeSegment, number> = { hour: 23, minute: 59 };

export const padSegment = (value: number): string => String(value).padStart(2, "0");

export const SEGMENT_OPTIONS: Record<TTimeSegment, string[]> = {
  hour: Array.from({ length: SEGMENT_MAX.hour + 1 }, (_, i) => padSegment(i)),
  minute: Array.from({ length: SEGMENT_MAX.minute + 1 }, (_, i) => padSegment(i)),
};

/** Набранный текст, если это начало допустимого часа или минуты, иначе null — такой ввод не принимаем. */
export const sanitizeSegment = (raw: string, segment: TTimeSegment): string | null => {
  if (!/^\d{0,2}$/.test(raw)) return null;
  return Number(raw) > SEGMENT_MAX[segment] ? null : raw;
};

/** Варианты под набранное: «23» → 23; «2» → 02 и 20–23; пусто → все. */
export const filterSegmentOptions = (query: string, segment: TTimeSegment): string[] =>
  query === ""
    ? SEGMENT_OPTIONS[segment]
    : SEGMENT_OPTIONS[segment].filter(
        (option) => option.startsWith(query) || (query.length === 1 && option === `0${query}`),
      );

/** Время, вставленное целиком: «23:33», «9.05», «2333». */
export const parseTimeText = (text: string): ITimeParts | null => {
  const match = /^\s*(\d{1,2})[:.\s-](\d{2})\s*$/.exec(text) ?? /^\s*(\d{2})(\d{2})\s*$/.exec(text);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > SEGMENT_MAX.hour || minute > SEGMENT_MAX.minute) return null;
  return { hour: padSegment(hour), minute: padSegment(minute) };
};
