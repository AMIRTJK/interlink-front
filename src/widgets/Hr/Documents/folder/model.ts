import {
  BookOpenCheck,
  ClipboardList,
  File,
  FilePenLine,
  Handshake,
  IdCard,
  PackageCheck,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { TDocumentCategoryId } from "../catalog";

export const FOLDER_VIEWS = ["list", "cards"] as const;
export type TFolderView = (typeof FOLDER_VIEWS)[number];

export const ALL_CATEGORIES = "all";

export const FOLDER_URL_DEFAULTS = {
  view: FOLDER_VIEWS[0] as string,
  category: ALL_CATEGORIES,
};

/** Цвета категорий — в `sheet.css`, по атрибуту `data-category`. */
export const CATEGORY_ICONS: Record<TDocumentCategoryId, LucideIcon> = {
  labor: FilePenLine,
  applications: ClipboardList,
  agreements: Handshake,
  policies: ShieldCheck,
  acknowledgements: BookOpenCheck,
  liability: PackageCheck,
  personal: IdCard,
  other: File,
};

export const FORMAT_LABELS = { a4: "Лист A4", files: "Файлы" } as const;

/** Сколько держится подсветка только что добавленных документов. */
export const HIGHLIGHT_MS = 6000;

/** Ссылка на всю карточку: кнопки лежат поверх неё, а не внутри. */
export const STRETCHED_LINK_CLASS =
  "outline-none after:absolute after:inset-0 after:content-[''] after:outline-th-accent-500 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2";
