import { formatDay, getDocumentStatus } from "../../EmployeePage/documentModel";
import { DOCUMENT_CATEGORIES, type TDocumentCategoryId } from "../catalog";
import { DOCUMENT_STATUS_META, type IDocumentItem, NO_NUMBER } from "../model";
import { CATEGORY_ICONS, FORMAT_LABELS } from "./model";

export interface ICategoryCount {
  id: string;
  label: string;
  count: number;
}

/** Категории каталога, в которых у сотрудника есть документы. */
export const countCategories = (documents: IDocumentItem[]): ICategoryCount[] =>
  DOCUMENT_CATEGORIES.map(({ id, label }) => ({
    id,
    label,
    count: documents.filter(({ categoryId }) => categoryId === id).length,
  })).filter(({ count }) => count > 0);

const isCategory = (id: string): id is TDocumentCategoryId => id in CATEGORY_ICONS;

/** Неизвестная категория — «Другие». */
export const toCategoryId = (id: string): TDocumentCategoryId => (isCategory(id) ? id : "other");

export const getStatusMeta = ({ status, rawStatus }: IDocumentItem) => {
  if (status) return DOCUMENT_STATUS_META[status];
  return rawStatus ? getDocumentStatus(rawStatus) : null;
};

/** У документов портала название и вид совпадают: дважды одно и то же не пишем. */
export const getDistinctTypeName = ({ title, typeName }: IDocumentItem) =>
  typeName === title || typeName === "—" ? "" : typeName;

export const getActionLabel = ({ format, status }: IDocumentItem) => {
  if (format === "files") return "Открыть файлы";
  return status === "draft" ? "Открыть редактор" : "Просмотреть";
};

/** Сведения о документе для вставки в письмо или таблицу. */
export const buildCopyText = (item: IDocumentItem) =>
  [
    item.title,
    getDistinctTypeName(item) && `Вид: ${item.typeName}`,
    `Номер: ${item.number || NO_NUMBER}`,
    `Дата: ${formatDay(item.issuedAt)}`,
    getStatusMeta(item) && `Статус: ${getStatusMeta(item)?.label}`,
    item.expiresAt && `Действует до: ${formatDay(item.expiresAt)}`,
    `Формат: ${FORMAT_LABELS[item.format]}`,
  ]
    .filter(Boolean)
    .join("\n");
