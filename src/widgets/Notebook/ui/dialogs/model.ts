import type { INotebook, INotePage, ISection } from "../../model";

export type TDialog =
  | { kind: "create-notebook" }
  | { kind: "rename-notebook"; notebook: INotebook }
  | { kind: "delete-notebook"; notebook: INotebook }
  | { kind: "create-section"; notebookId: string }
  | { kind: "edit-section"; section: ISection }
  | { kind: "delete-section"; section: ISection }
  | { kind: "move-page"; page: INotePage }
  | { kind: "delete-page"; page: INotePage };

export const DIALOG_TEXTS = {
  name: "Название",
  color: "Цвет закладки",
  notebookPlaceholder: "Например, Личное",
  sectionPlaceholder: "Например, Встречи",
  createNotebook: "Новый блокнот",
  renameNotebook: "Переименовать блокнот",
  createSection: "Новый раздел",
  editSection: "Раздел",
  movePage: "Переместить страницу",
  targetSection: "Раздел",
  move: "Переместить",
  deleteNotebook: (title: string) => `Удалить блокнот «${title}»?`,
  deleteNotebookHint:
    "Разделы блокнота удалятся. Страницы останутся: они перейдут в «Без раздела» первого блокнота.",
  deleteSection: (title: string) => `Удалить раздел «${title}»?`,
  deleteSectionHint:
    "Страницы останутся: они перейдут в «Без раздела» первого блокнота.",
  deletePage: (title: string) => `Удалить страницу «${title}»?`,
  deletePageHint:
    "Заметка удалится и на сервере, вместе с оформлением и вложениями. Вернуть её будет нельзя.",
} as const;
