// Вложение письма. Живёт в двух состояниях, и их важно различать:
// выбранное в браузере (есть `file`) уходит на бэкенд ближайшим сохранением
// черновика, уже сохранённое (есть `url`) — только скачивается.
export interface AttachedFile {
  id: string;
  name: string;
  /** Размер, уже приведённый к «2.4 МБ» / «845 КБ» для показа на чипе. */
  size: string;
  type: string;
  /** Выбран в браузере и ещё не отправлен на сервер. */
  file?: File;
  /** Ссылка на скачивание; есть только у вложений, сохранённых на бэкенде. */
  url?: string;
  /**
   * Готовые ссылки от бэкенда (как отдаёт /my-files): просмотр в браузере
   * (inline) и скачивание — оба под /api/… с CORS и Bearer-токеном. Если бэкенд
   * их вернёт, фронт возьмёт именно их (см. createApiFileFromAttachedFile).
   */
  previewUrl?: string;
  downloadUrl?: string;
}

/** Вложение в ответе бэкенда: имена полей у ручек различаются. */
export interface IServerAttachment {
  id?: number | string;
  original_name?: string;
  name?: string;
  size?: number | string | null;
  url?: string | null;
  preview_url?: string | null;
  previewUrl?: string | null;
  download_url?: string | null;
  downloadUrl?: string | null;
}
