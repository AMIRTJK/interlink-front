/**
 * Общие тексты интерфейса, которые повторяются в разных модулях.
 * Файл попадает в стартовый чанк: тексты одного модуля живут в его `model.ts`.
 */
export const COMMON_TEXTS = {
  save: "Сохранить",
  cancel: "Отмена",
  close: "Закрыть",
  delete: "Удалить",
  create: "Создать",
  add: "Добавить",
  edit: "Редактировать",
  download: "Скачать",
  send: "Отправить",
  reset: "Сбросить",
  clear: "Очистить",
  retry: "Повторить",
  done: "Готово",
  back: "Назад",
  toHome: "На главную",
  yes: "Да",
  no: "Нет",
  actions: "Действия",
  zoomIn: "Увеличить",
  zoomOut: "Уменьшить",
  previousPage: "Предыдущая страница",
  nextPage: "Следующая страница",
  searchPlaceholder: "Поиск...",
  selectDate: "Выберите дату",

  loading: "Загрузка...",
  noData: "Нет данных",
  nothingFound: "Ничего не найдено",

  operationForbidden: "У вас недостаточно прав для выполнения этой операции",
} as const;
