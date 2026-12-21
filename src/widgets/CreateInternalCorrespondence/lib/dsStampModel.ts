export type DSStampLang = "EN" | "RU" | "TJ";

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
