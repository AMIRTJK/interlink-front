import type { IUnit, TUnitKind } from "../model";
import type { IFieldError } from "./model";

/** isPerson — руководящая должность, а не подразделение; child — тип, который окно предлагает первым для подчинённого. */
export const CREATE_KINDS: Record<
  TUnitKind,
  { placeholder: string; child: TUnitKind; isPerson?: boolean }
> = {
  organization: { placeholder: "Название организации", child: "leader" },
  leader: { placeholder: "Руководитель", child: "deputy", isPerson: true },
  deputy: { placeholder: "Заместитель руководителя", child: "main_directorate", isPerson: true },
  main_directorate: { placeholder: "Главное управление …", child: "directorate" },
  directorate: { placeholder: "Управление …", child: "department" },
  department: { placeholder: "Отдел …", child: "sector" },
  sector: { placeholder: "Сектор …", child: "sector" },
  subsidiary: { placeholder: "Название подведомственной организации", child: "leader" },
};

export interface ICreateDraft {
  kind: TUnitKind;
  name: string;
  parentId: string | null;
  headId: number | null;
  headName: string;
  planned: string;
  note: string;
}

export type TCreateError = IFieldError<"name" | "planned">;

export const isOrgCreateKind = (kind: TUnitKind) =>
  kind === "organization" || kind === "subsidiary";

export const getCreateError = (draft: ICreateDraft): TCreateError | null => {
  if (!draft.name.trim()) {
    const isPerson = CREATE_KINDS[draft.kind].isPerson;
    return { field: "name", message: isPerson ? "Введите должность" : "Введите название" };
  }
  const planned = Number(draft.planned);
  if (!Number.isInteger(planned) || planned < 0) {
    return { field: "planned", message: "Целое число от 0" };
  }
  return null;
};

/** Бэкенд хранит только отдел, поэтому на схеме тип определяется местом в дереве. */
const isKindSaved = (kind: TUnitKind, parent?: IUnit) => {
  if (isOrgCreateKind(kind)) return true;
  return kind === (parent?.dept ? "sector" : "department");
};

/** Заполненное в окне, для чего в API нет полей. */
export const getUnsavedFields = (draft: ICreateDraft, parent?: IUnit): string[] =>
  [
    { label: "тип", isLost: !isKindSaved(draft.kind, parent) },
    { label: "подчинённость", isLost: isOrgCreateKind(draft.kind) && !!parent?.dept },
    { label: "имя руководителя вручную", isLost: !draft.headId && !!draft.headName.trim() },
    { label: "штатные единицы", isLost: Number(draft.planned) > 0 },
    { label: "заметка", isLost: !!draft.note.trim() },
  ]
    .filter((field) => field.isLost)
    .map((field) => field.label);

const LATIN: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
  х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ғ: "g", ӣ: "i", қ: "q", ӯ: "u", ҳ: "h", ҷ: "j",
};
const MAX_CODE_LENGTH = 40;

/** Код отдела обязателен для API, но в окне его нет: собираем из названия, без повторов. */
export const buildDepartmentCode = (name: string, usedCodes: ReadonlySet<string>) => {
  const base =
    [...name.toLowerCase()]
      .map((char) => LATIN[char] ?? char)
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, MAX_CODE_LENGTH)
      .replace(/^-+|-+$/g, "") || "department";
  let code = base;
  for (let index = 2; usedCodes.has(code); index += 1) code = `${base}-${index}`;
  return code;
};
