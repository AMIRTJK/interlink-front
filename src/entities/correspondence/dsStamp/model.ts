export type DSStampLang = "EN" | "RU" | "TJ";

/** Служебный атрибут печати ЭЦП в теле письма (вне потока, пагинация не трогает). */
export const STAMP_ATTR = "data-signature-stamp";

export interface DSStampData {
  name: string;
  certSerial: string;
  signedAt: string;
  validUntil: string;
}

// viewBox штампа. Соотношение сторон 760×333 в точности повторяет утверждённый
// макет; любой физический размер на листе А4 получается простым масштабированием
// с сохранением пропорций (preserveAspectRatio). Единый источник истины для
// высоты/ширины — чтобы предпросмотр, документ и печать совпадали.
export const DS_STAMP_VIEW_W = 760;
export const DS_STAMP_VIEW_H = 333;

// Высота штампа для заданной ширины, сохраняющая пропорции макета.
export const dsStampHeightForWidth = (width: number): number =>
  Math.round((width * DS_STAMP_VIEW_H) / DS_STAMP_VIEW_W);

/** Форматирует дату подписания в DD.MM.YYYY; если даты ещё нет — текущая дата. */
export const formatDSStampDate = (raw?: string | null): string => {
  if (raw) {
    const trimmed = raw.trim();
    const [datePart = ""] = trimmed.split(" ");
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(datePart)) return datePart;
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("ru-RU");
    }
  }
  return new Date().toLocaleDateString("ru-RU");
};

/**
 * Запасной серийный номер, пока бэкенд подтверждает подпись методом `simple`
 * и не отдаёт реквизиты сертификата. Год берётся из текущей даты.
 */
export const buildFallbackCertSerial = (
  initials?: string | null,
  seed?: string | number | null,
): string => {
  const year = new Date().getFullYear();
  const cleanInitials =
    (initials || "XX").replace(/[^A-Za-zА-Яа-яЁё0-9]/g, "") || "XX";
  const numericSeed = seed != null ? Number(seed) : NaN;
  const suffix = Number.isFinite(numericSeed)
    ? Math.abs(numericSeed * 317 + 10000)
    : 84201;
  return `SN-${year}-${cleanInitials}-${suffix}`;
};

/** Запасной срок действия (1 год от даты подписи), если бэкенд не прислал срок сертификата. */
export const buildFallbackCertValidity = (signedAt?: string | null): string => {
  const parsed = signedAt ? new Date(signedAt) : new Date();
  const start = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const end = new Date(start);
  end.setFullYear(end.getFullYear() + 1);
  return `аз ${start.toLocaleDateString("ru-RU")} то ${end.toLocaleDateString("ru-RU")}`;
};

// Подписи штампа на трёх языках. Латиница/цифры рисуются шрифтом Orbitron,
// кириллица — системным sans (в Orbitron нет кириллических глифов), ровно как
// ведёт себя `font-family: Orbitron, sans-serif` в утверждённом макете.
export const DS_LOCALIZATION: Record<
  DSStampLang,
  {
    subtitle: string;
    ownerTitle: string;
    signatureText: string;
    certNumberTitle: string;
    dateOfIssueTitle: string;
    validityTitle: string;
    fromText: string;
    toText: string;
    statusText: string;
    authorityText: string;
    footerText: string;
  }
> = {
  TJ: {
    subtitle: "ҲУВИЯТИ РАҚАМӢ",
    ownerTitle: "Соҳиби сертификат",
    signatureText: "Имзои электронии рақамӣ",
    certNumberTitle: "Рақами сертификат",
    dateOfIssueTitle: "Санаи додан",
    validityTitle: "Мӯҳлати эътибор",
    fromText: "аз",
    toText: "то",
    statusText: "ACTIVE & VERIFIED",
    authorityText: "TJ-Root Certificate Authority",
    footerText: "Secured · Encrypted · Tamper-Proof",
  },
  RU: {
    subtitle: "ЦИФРОВАЯ ЛИЧНОСТЬ",
    ownerTitle: "Владелец сертификата",
    signatureText: "Электронная цифровая подпись",
    certNumberTitle: "Номер сертификата",
    dateOfIssueTitle: "Дата выдачи",
    validityTitle: "Срок действия",
    fromText: "с",
    toText: "по",
    statusText: "АКТИВЕН И ПОДТВЕРЖДЁН",
    authorityText: "TJ-Root Certificate Authority",
    footerText: "Защищено · Зашифровано · Безопасно",
  },
  EN: {
    subtitle: "DIGITAL IDENTITY",
    ownerTitle: "Certificate holder",
    signatureText: "Electronic Digital Signature",
    certNumberTitle: "Certificate number",
    dateOfIssueTitle: "Date of issue",
    validityTitle: "Validity period",
    fromText: "from",
    toText: "to",
    statusText: "ACTIVE & VERIFIED",
    authorityText: "TJ-Root Certificate Authority",
    footerText: "Secured · Encrypted · Tamper-Proof",
  },
};
