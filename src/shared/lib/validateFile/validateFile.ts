const BYTES_PER_MB = 1024 * 1024;

export interface IFileValidationOptions {
  /** Максимальный размер файла в мегабайтах. */
  maxMb?: number;
  /** Допустимые MIME-типы или префиксы-маски (например, `"image/*"`, `"application/pdf"`). */
  mime?: readonly string[];
  /** Допустимые расширения с точкой или без неё (без учёта регистра). */
  ext?: readonly string[];
  /** Разрешать ли пустые файлы (0 байт). По умолчанию `false`. */
  allowEmpty?: boolean;
}

export type TFileValidationReason = "empty" | "size" | "type";

export type TFileValidationResult =
  | { ok: true }
  | { ok: false; error: string; reason: TFileValidationReason };

const normalizeExt = (raw: string): string =>
  raw.trim().toLowerCase().replace(/^\./, "");

const getFileExtension = (fileName: string): string => {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === fileName.length - 1) return "";
  return fileName.slice(lastDot + 1).toLowerCase();
};

const matchesMime = (fileType: string, allowed: readonly string[]): boolean => {
  const normalized = fileType.trim().toLowerCase();
  if (!normalized) return false;

  return allowed.some((pattern) => {
    const rule = pattern.trim().toLowerCase();
    if (rule.endsWith("/*")) {
      return normalized.startsWith(rule.slice(0, -1));
    }
    return normalized === rule;
  });
};

const formatTypeError = (
  fileName: string,
  options: Pick<IFileValidationOptions, "mime" | "ext">,
): string => {
  if (options.ext?.length) {
    const list = options.ext.map((item) => `.${normalizeExt(item)}`).join(", ");
    return `Недопустимый формат файла «${fileName}». Разрешены: ${list}`;
  }
  if (options.mime?.length === 1 && options.mime[0] === "image/*") {
    return `Файл «${fileName}» должен быть изображением`;
  }
  return `Недопустимый тип файла «${fileName}»`;
};

/**
 * Единая клиентская проверка файла перед загрузкой: пустота, размер, MIME и расширение.
 * Итоговая проверка безопасности всегда остаётся на бэкенде.
 */
export const validateFile = (
  file: File,
  options: IFileValidationOptions = {},
): TFileValidationResult => {
  const { maxMb, mime, ext, allowEmpty = false } = options;

  if (!allowEmpty && file.size === 0) {
    return {
      ok: false,
      reason: "empty",
      error: `Файл «${file.name}» пустой`,
    };
  }

  if (maxMb !== undefined && file.size > maxMb * BYTES_PER_MB) {
    return {
      ok: false,
      reason: "size",
      error: `Файл «${file.name}» превышает допустимый размер (${maxMb} МБ)`,
    };
  }

  const hasExtRule = Boolean(ext && ext.length > 0);
  const hasMimeRule = Boolean(mime && mime.length > 0);

  if (hasExtRule && ext) {
    const fileExt = getFileExtension(file.name);
    const allowedExts = ext.map(normalizeExt);
    if (!fileExt || !allowedExts.includes(fileExt)) {
      return {
        ok: false,
        reason: "type",
        error: formatTypeError(file.name, { mime, ext }),
      };
    }
  }

  if (hasMimeRule && mime) {
    // В Windows браузер часто отдаёт пустой file.type для офисных форматов и архивов:
    // если расширение уже проверено правилом `ext`, пустой MIME пропускаем.
    const mimeOk = file.type
      ? matchesMime(file.type, mime)
      : hasExtRule;

    if (!mimeOk) {
      return {
        ok: false,
        reason: "type",
        error: formatTypeError(file.name, { mime, ext }),
      };
    }
  }

  return { ok: true };
};

/** Фильтрует список файлов через `validateFile`, возвращая прошедшие проверку и список ошибок. */
export const filterValidFiles = (
  files: readonly File[],
  options: IFileValidationOptions = {},
): { valid: File[]; errors: string[] } => {
  const valid: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const result = validateFile(file, options);
    if (result.ok) {
      valid.push(file);
    } else {
      errors.push(result.error);
    }
  }

  return { valid, errors };
};
