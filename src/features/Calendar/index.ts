import { lazy } from "react";

export { THEME_EVENT_COLOR, THEME_EVENT_COLOR_CSS } from "./eventColors";

// Лениво на уровне публичного API: календарь берёт отсюда и цвета событий, и статический
// реэкспорт тянул бы форму с выбором участников вместе с сеткой.
export const CreateTaskModal = lazy(() =>
	import("./CreateTaskModal").then((module) => ({ default: module.CreateTaskModal })),
);
