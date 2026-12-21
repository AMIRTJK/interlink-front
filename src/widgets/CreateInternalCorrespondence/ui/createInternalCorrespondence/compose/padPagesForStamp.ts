// Дополняем массив страниц пустыми, чтобы страница со штампом существовала,
// даже если на ней нет текстовых блоков.
const padPagesForStamp = (
  pages: string[],
  stamp: { pageIndex: number } | null,
) => {
  if (stamp) while (pages.length <= stamp.pageIndex) pages.push("");
  return pages;
};

export { padPagesForStamp };
