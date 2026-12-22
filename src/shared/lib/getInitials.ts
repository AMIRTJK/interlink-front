interface IInitialsOptions {
  /** Что вернуть, если имени нет. */
  fallback?: string;
  /** Сколько букв брать, когда имя состоит из одного слова. */
  singleWordLetters?: 1 | 2;
}

/** Инициалы для аватара: первые буквы первых двух слов имени. */
export const getInitials = (
  name?: string | null,
  { fallback = "", singleWordLetters = 1 }: IInitialsOptions = {},
): string => {
  const [first, second] = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!first) return fallback;

  const letters = second
    ? first.charAt(0) + second.charAt(0)
    : first.slice(0, singleWordLetters);
  return letters.toUpperCase();
};
