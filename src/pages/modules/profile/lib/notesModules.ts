import { lazy } from "react";
import { readCabinetBorders } from "@shared/config";

const loadNotebook = () => import("@widgets/Notebook");
const loadPersonalTasksRegistry = () => import("@widgets/PersonalTasksRegistry");

export const Notebook = lazy(() => loadNotebook().then((m) => ({ default: m.Notebook })));

export const PersonalTasksRegistry = lazy(() =>
  loadPersonalTasksRegistry().then((m) => ({ default: m.PersonalTasksRegistry })),
);

/** Прогреваем только тот вид заметок, который сейчас откроется. */
export const preloadNotes = () =>
  readCabinetBorders() ? loadPersonalTasksRegistry() : loadNotebook();
