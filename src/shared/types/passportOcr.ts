/**
 * Поля, распознанные OCR из фотографий паспорта.
 * Пока OCR на сервере отключён (не установлен Tesseract) — все поля приходят как null.
 * После активации OCR контракт не меняется: fields начнёт приходить заполненным,
 * и фронтенд автоматически подставит эти значения в форму создания сотрудника.
 * Список полей может расширяться на бэкенде — поэтому допускаем произвольные ключи.
 */
export interface IPassportOcrFields {
  last_name?: string | null;
  first_name?: string | null;
  middle_name?: string | null;
  passport_series?: string | null;
  passport_number?: string | null;
  birth_date?: string | null;
  gender?: string | null;
  address?: string | null;
  inn?: string | null;
  [key: string]: string | null | undefined;
}

export interface IPassportOcrData {
  /** "disabled" пока OCR не установлен на сервере; после активации — например "success". */
  status: string;
  /** Распознанные значения. null (или отсутствие) — OCR ещё не дал данных, форма работает вручную. */
  fields?: IPassportOcrFields | null;
  [key: string]: unknown;
}
