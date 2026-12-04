/**
 * «Цвет темы» у события. Хранится тем же значением, что раньше было «Синим»
 * по умолчанию: бэкенд ждёт hex, а все старые события с этим цветом тоже
 * начинают следовать теме.
 */
export const THEME_EVENT_COLOR = "#33BFFF";

/** Как «Цвет темы» рисуется в разметке и CSS. */
export const THEME_EVENT_COLOR_CSS = "var(--th-accent-600)";

export const EVENT_COLOR_OPTIONS = [
	{ name: "Цвет темы", value: THEME_EVENT_COLOR, swatch: THEME_EVENT_COLOR_CSS },
	{ name: "Красный", value: "#E62E7B", swatch: "#E62E7B" },
	{ name: "Зеленый", value: "#29CC39", swatch: "#29CC39" },
	{ name: "Оранжевый", value: "#FF6633", swatch: "#FF6633" },
	{ name: "Пурпурный", value: "#8833FF", swatch: "#8833FF" },
] as const;
