import { lazy } from "react";

export { TaskCard } from "./TaskCard";
export { TaskDetailsModal } from "./TaskDetailsModal";
export { THEME_EVENT_COLOR, THEME_EVENT_COLOR_CSS } from "./eventColors";
export * from "./task-details-modal.css";

// Лениво на уровне публичного API: календарь берёт отсюда и цвета событий, и статический
// реэкспорт тянул бы форму с выбором участников вместе с сеткой.
export const CreateTaskModal = lazy(() =>
	import("./CreateTaskModal").then((module) => ({ default: module.CreateTaskModal })),
);
