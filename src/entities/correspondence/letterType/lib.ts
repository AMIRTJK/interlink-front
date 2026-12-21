export type CorrespondenceLinkType = "reply" | "forward" | null | undefined;

interface ILabeledObject {
  label?: string | null;
  name?: string | null;
  title?: string | null;
}

export interface ILetterTypeSource {
  letter_type?: string | ILabeledObject | null;
  letter_type_name?: string | null;
  letter_type_label?: string | null;
  document_type?: string | ILabeledObject | null;
  document_type_name?: string | null;
  document_type_label?: string | null;
  type?: string | null;
  link_type?: CorrespondenceLinkType;
  relation_label?: string | null;
}

const LETTER_TYPE_MAP: Record<string, string> = {
  guzorish: "Гузориш",
  ariza: "Ариза",
  darkhost: "Дархост",
  malumotnoma: "Маълумотнома",
  maktub: "Мактуб",
  Гузориш: "Гузориш",
  Ариза: "Ариза",
  Дархост: "Дархост",
  Маълумотнома: "Маълумотнома",
  Мактуб: "Мактуб",
};

const readLabeledObject = (value: unknown): string | undefined => {
  if (typeof value !== "object" || value === null) return undefined;
  const obj = value as ILabeledObject;
  return obj.label || obj.name || obj.title || undefined;
};

export const getLetterTypeName = (d: ILetterTypeSource | null | undefined): string => {
  if (!d) return "Мактуб";

  const letterLabel = readLabeledObject(d.letter_type);
  if (letterLabel) return letterLabel;

  const docLabel = readLabeledObject(d.document_type);
  if (docLabel) return docLabel;

  const rawType =
    d.letter_type ||
    d.letter_type_name ||
    d.letter_type_label ||
    d.document_type ||
    d.document_type_name ||
    d.document_type_label ||
    d.type;

  if (typeof rawType === "string" && rawType.trim()) {
    const trimmed = rawType.trim();
    const key = trimmed.toLowerCase();
    if (LETTER_TYPE_MAP[key]) return LETTER_TYPE_MAP[key];
    if (LETTER_TYPE_MAP[trimmed]) return LETTER_TYPE_MAP[trimmed];
    return trimmed;
  }

  return "Мактуб";
};

export const getCorrespondenceLinkTypeLabel = (
  linkType: CorrespondenceLinkType,
  relationLabel?: string | null,
  record?: ILetterTypeSource | null,
): { label: string; color: string } | null => {
  const label = getLetterTypeName(
    record || { link_type: linkType, relation_label: relationLabel },
  );
  return { label, color: "#7B46C0" };
};
