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
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;

  const letters =
    words.length === 1
      ? words[0].slice(0, singleWordLetters)
      : words[0][0] + words[1][0];
  return letters.toUpperCase();
};
