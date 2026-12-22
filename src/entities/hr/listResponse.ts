/** Страница списка в формате пагинации Laravel. */
export interface IListPage<T> {
  data?: T[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

/** Массив без обёртки: полей страницы у него нет. */
type TPlainList<T> = T[] & { [K in keyof IListPage<T>]?: undefined };

/**
 * Ответ списочных ручек администрирования. Часть из них отдаёт страницу внутри
 * `data`, часть — массив в `data` или сразу массив, поэтому читаем через `?.`.
 */
export type TListResponse<T> =
  | TPlainList<T>
  | { data?: TPlainList<T> | IListPage<T> };
