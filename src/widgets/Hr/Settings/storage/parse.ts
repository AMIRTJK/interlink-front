import {
  BLANK_KINDS,
  BLOCK_ALIGNS,
  IMAGE_WIDTH_MIN,
  LINE_VARIANTS,
  PAPER_THEME_IDS,
  PLACEMENT_WIDTH_MIN,
  REQUISITE_KEYS,
  TEXT_COLORS,
  TEXT_SIZES,
  type IBlank,
  type IPlacement,
  type TBlock,
} from "../blanks/model";
import { isRecord } from "../common";
import {
  DICTIONARY_IDS,
  createDefaultDictionaries,
  type IDictionaryItem,
  type TDictionaries,
} from "../dictionaries/model";
import type { IOrganizationSettings } from "../organization/model";
import {
  CURRENCIES,
  DEFAULT_RULES,
  PROBATION_MAX,
  WORKDAY_MAX,
  type IHrRules,
} from "../rules/model";

/** Разбор вернул `null` — данные непригодны целиком, берутся начальные. */
type TParser<T> = (value: unknown) => T | null;

const toText = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

const toNumber = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;

const toOption = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.find((option) => option === value) ?? fallback;

/** Непригодные записи отбрасываются, остальные остаются. */
const toList = <T>(value: unknown, parse: TParser<T>): T[] =>
  Array.isArray(value)
    ? value.flatMap((item: unknown) => {
        const parsed = parse(item);
        return parsed === null ? [] : [parsed];
      })
    : [];

const parsePlacement: TParser<IPlacement> = (value) => {
  if (!isRecord(value)) return null;
  const width = toNumber(value.width, PLACEMENT_WIDTH_MIN, 100, 50);
  return {
    width,
    x: toNumber(value.x, 0, 100 - width, 0),
    y: toNumber(value.y, 0, 99, 0),
  };
};

const parseBlock: TParser<TBlock> = (value) => {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const base = { id: value.id, placement: parsePlacement(value.placement) };
  switch (value.type) {
    case "text":
      return {
        ...base,
        type: "text",
        text: toText(value.text),
        align: toOption(value.align, BLOCK_ALIGNS, "left"),
        size: toOption(value.size, TEXT_SIZES, "m"),
        color: toOption(value.color, TEXT_COLORS, "normal"),
        isBold: value.isBold === true,
      };
    case "image": {
      const src = toText(value.src);
      return {
        ...base,
        type: "image",
        // Только встроенная картинка: чужой адрес в хранилище не загружаем.
        src: src.startsWith("data:image/") ? src : "",
        fileName: toText(value.fileName),
        width: toNumber(value.width, IMAGE_WIDTH_MIN, 100, 24),
        align: toOption(value.align, BLOCK_ALIGNS, "left"),
      };
    }
    case "requisites": {
      const { fields } = value;
      return {
        ...base,
        type: "requisites",
        fields: REQUISITE_KEYS.filter((key) => Array.isArray(fields) && fields.includes(key)),
      };
    }
    case "line":
      return { ...base, type: "line", variant: toOption(value.variant, LINE_VARIANTS, "thin") };
    case "signature":
      return {
        ...base,
        type: "signature",
        jobTitle: toText(value.jobTitle),
        signer: toText(value.signer),
      };
    default:
      return null;
  }
};

const parseBlank: TParser<IBlank> = (value) => {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  return {
    id: value.id,
    name: toText(value.name, "Без названия"),
    kind: toOption(value.kind, BLANK_KINDS, "letterhead"),
    theme: toOption(value.theme, PAPER_THEME_IDS, "portal"),
    isActive: value.isActive === true,
    updatedAt: toText(value.updatedAt),
    blocks: toList(value.blocks, parseBlock),
  };
};

const parseDictionaryItem: TParser<IDictionaryItem> = (value) => {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const name = toText(value.name).trim();
  return name ? { id: value.id, name, code: toText(value.code) } : null;
};

export const parseBlanks: TParser<IBlank[]> = (value) =>
  Array.isArray(value) ? toList(value, parseBlank) : null;

export const parseDictionaries: TParser<TDictionaries> = (value) => {
  if (!isRecord(value)) return null;
  const result = createDefaultDictionaries();
  for (const id of DICTIONARY_IDS) {
    if (Array.isArray(value[id])) result[id] = toList(value[id], parseDictionaryItem);
  }
  return result;
};

export const parseRules: TParser<IHrRules> = (value) => {
  if (!isRecord(value)) return null;
  return {
    documentFormat: toText(value.documentFormat, DEFAULT_RULES.documentFormat),
    orderFormat: toText(value.orderFormat, DEFAULT_RULES.orderFormat),
    probationMonths: toNumber(
      value.probationMonths,
      0,
      PROBATION_MAX,
      DEFAULT_RULES.probationMonths,
    ),
    workdayHours: toNumber(value.workdayHours, 1, WORKDAY_MAX, DEFAULT_RULES.workdayHours),
    currency: toOption(value.currency, CURRENCIES, DEFAULT_RULES.currency),
    approvalSteps: toList(value.approvalSteps, (step) => toText(step).trim() || null),
  };
};

export const parseOrganization: TParser<IOrganizationSettings> = (value) => {
  if (!isRecord(value)) return null;
  const heads: IOrganizationSettings["heads"] = {};
  for (const [id, item] of Object.entries(isRecord(value.heads) ? value.heads : {})) {
    if (isRecord(item)) {
      heads[id] = { head: toText(item.head), headPosition: toText(item.headPosition) };
    }
  }
  return { selectedId: typeof value.selectedId === "number" ? value.selectedId : null, heads };
};
