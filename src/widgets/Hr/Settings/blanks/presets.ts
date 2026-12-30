import { createId } from "../common";
import type { IBlank, ITextBlock, TBlankKind, TBlock, TBlockType, TPaperThemeId } from "./model";

const createText = (text: string, look: Partial<ITextBlock> = {}): ITextBlock => ({
  id: createId(),
  type: "text",
  placement: null,
  text,
  align: "left",
  size: "m",
  color: "normal",
  isBold: false,
  ...look,
});

export const createBlock = (type: TBlockType): TBlock => {
  const base = { id: createId(), placement: null };
  switch (type) {
    case "text":
      return createText("Новый текст");
    case "image":
      return { ...base, type, src: "", fileName: "", width: 24, align: "left" };
    case "requisites":
      return { ...base, type, fields: ["organization", "inn", "address", "phone", "email"] };
    case "line":
      return { ...base, type, variant: "thin" };
    case "signature":
      return { ...base, type, jobTitle: "{Должность руководителя}", signer: "{Руководитель}" };
  }
};

const createKindBlocks = (kind: TBlankKind): TBlock[] => {
  switch (kind) {
    case "letterhead":
      return [
        createBlock("image"),
        createText("{Организация}", { size: "xl", color: "theme", isBold: true }),
        createText("{Адрес} · {Телефон} · {Почта}", { size: "s", color: "muted" }),
        { id: createId(), placement: null, type: "line", variant: "gradient" },
      ];
    case "requisites":
      return [
        createText("Реквизиты", { size: "l", color: "theme", isBold: true }),
        createBlock("requisites"),
      ];
    case "signature":
      return [createBlock("signature")];
  }
};

const KIND_THEMES: Record<TBlankKind, TPaperThemeId> = {
  letterhead: "portal",
  requisites: "teal",
  signature: "violet",
};

/** Заготовка нового бланка; без вида — чистый лист. */
export const createBlank = (kind?: TBlankKind): IBlank => ({
  id: createId(),
  name: "",
  kind: kind ?? "letterhead",
  theme: kind ? KIND_THEMES[kind] : "portal",
  isActive: false,
  updatedAt: "",
  blocks: kind ? createKindBlocks(kind) : [],
});

/** Примеры для первого открытия: вместо данных организации — названия реквизитов. */
export const createSampleBlanks = (): IBlank[] => [
  {
    ...createBlank("letterhead"),
    id: "sample-letterhead",
    name: "Фирменный бланк — пример",
    isActive: true,
  },
  {
    ...createBlank("requisites"),
    id: "sample-requisites",
    name: "Реквизиты организации — пример",
    isActive: true,
  },
];
