type TVersionNumber = number | string | null | undefined;

/** Части номера: «v1.10», 1.1 и «Версия 3.0» → [1, 10], [1, 1], [3, 0]. */
const parseVersionNumber = (value: TVersionNumber): number[] | null => {
  const match = String(value ?? "").match(/\d+(?:\.\d+)*/);
  return match ? match[0].split(".").map(Number) : null;
};

/**
 * Порядок номеров версий по частям: 1.9 раньше 1.10, а 1 и 1.0 равны.
 * Нераспознанные номера идут в начало, между собой порядок не меняют.
 */
export const compareVersionNumbers = (
  left: TVersionNumber,
  right: TVersionNumber,
): number => {
  const a = parseVersionNumber(left);
  const b = parseVersionNumber(right);
  if (!a || !b) return Number(Boolean(a)) - Number(Boolean(b));

  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

/** Один и тот же номер независимо от записи: 1, «1», «v1», «1.0». */
export const isSameVersionNumber = (
  left: TVersionNumber,
  right: TVersionNumber,
): boolean =>
  parseVersionNumber(left) !== null && compareVersionNumbers(left, right) === 0;
