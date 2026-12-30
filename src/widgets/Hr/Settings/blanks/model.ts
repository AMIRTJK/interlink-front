export const BLANK_KINDS = ["letterhead", "requisites", "signature"] as const;
export type TBlankKind = (typeof BLANK_KINDS)[number];

export const BLANK_KIND_LABELS: Record<TBlankKind, string> = {
  letterhead: "Фирменный бланк",
  requisites: "Реквизиты",
  signature: "Блок подписи",
};

export const BLOCK_ALIGNS = ["left", "center", "right"] as const;
export type TBlockAlign = (typeof BLOCK_ALIGNS)[number];
export const TEXT_SIZES = ["s", "m", "l", "xl"] as const;
export type TTextSize = (typeof TEXT_SIZES)[number];
export const TEXT_COLORS = ["normal", "muted", "theme"] as const;
export type TTextColor = (typeof TEXT_COLORS)[number];
export const LINE_VARIANTS = ["thin", "gradient", "accent"] as const;
export type TLineVariant = (typeof LINE_VARIANTS)[number];

export const REQUISITE_KEYS = [
  "organization",
  "inn",
  "address",
  "phone",
  "email",
  "head",
  "headPosition",
] as const;
export type TRequisiteKey = (typeof REQUISITE_KEYS)[number];

/** Название реквизита; в тексте блока он же — вставка вида `{Организация}`. */
export const REQUISITE_LABELS: Record<TRequisiteKey, string> = {
  organization: "Организация",
  inn: "ИНН",
  address: "Адрес",
  phone: "Телефон",
  email: "Почта",
  head: "Руководитель",
  headPosition: "Должность руководителя",
};

/** Свободное место на листе, в процентах от его ширины и высоты. */
export interface IPlacement {
  x: number;
  y: number;
  width: number;
}

interface IBlockBase {
  id: string;
  /** `null` — блок идёт в общей последовательности. */
  placement: IPlacement | null;
}

export interface ITextBlock extends IBlockBase {
  type: "text";
  text: string;
  align: TBlockAlign;
  size: TTextSize;
  color: TTextColor;
  isBold: boolean;
}

export interface IImageBlock extends IBlockBase {
  type: "image";
  /** Уменьшенная картинка в виде data-URL; пусто — файл не выбран. */
  src: string;
  fileName: string;
  /** Ширина в процентах от полосы набора, пока блок в последовательности. */
  width: number;
  align: TBlockAlign;
}

export interface IRequisitesBlock extends IBlockBase {
  type: "requisites";
  fields: TRequisiteKey[];
}

export interface ILineBlock extends IBlockBase {
  type: "line";
  variant: TLineVariant;
}

export interface ISignatureBlock extends IBlockBase {
  type: "signature";
  jobTitle: string;
  signer: string;
}

export type TBlock = ITextBlock | IImageBlock | IRequisitesBlock | ILineBlock | ISignatureBlock;
export type TBlockType = TBlock["type"];

type TPatchOf<T> = T extends TBlock ? Partial<Omit<T, "id" | "type">> : never;
export type TBlockPatch = TPatchOf<TBlock>;

export const BLOCK_LABELS: Record<TBlockType, string> = {
  text: "Текст",
  image: "Изображение",
  requisites: "Реквизиты",
  line: "Линия",
  signature: "Подпись",
};

export const PAPER_THEME_IDS = ["portal", "violet", "teal", "amber", "graphite"] as const;
export type TPaperThemeId = (typeof PAPER_THEME_IDS)[number];

export interface IBlank {
  id: string;
  name: string;
  kind: TBlankKind;
  theme: TPaperThemeId;
  isActive: boolean;
  /** Дата последнего сохранения (ISO); пусто у нетронутого примера. */
  updatedAt: string;
  blocks: TBlock[];
}

export const BLANK_NAME_MAX = 120;
export const BLOCK_TEXT_MAX = 2000;
export const IMAGE_WIDTH_MIN = 10;
export const PLACEMENT_WIDTH_MIN = 5;

export const IMAGE_VALIDATION_OPTIONS = {
  maxMb: 5,
  mime: ["image/png", "image/jpeg", "image/webp"],
  ext: ["png", "jpg", "jpeg", "webp"],
} as const;
