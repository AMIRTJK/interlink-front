import * as React from "react";

/**
 * Страница из старой ссылки может оказаться дальше последней — тогда список
 * пуст, а пагинация не даёт вернуться. Переходим на последнюю существующую.
 */
export const usePageWithinRange = (
  page: number,
  total: number,
  perPage: number,
  setPage: (page: number) => void,
) => {
  React.useEffect(() => {
    const lastPage = Math.ceil(total / perPage);
    if (total > 0 && page > lastPage) setPage(lastPage);
  }, [page, total, perPage, setPage]);
};
