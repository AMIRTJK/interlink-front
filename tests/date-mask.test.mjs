// Ручной ввод даты рождения в форме сотрудника: точки ставятся сами,
// а несуществующая дата не должна уходить в форму.
import test from "node:test";
import assert from "node:assert/strict";

const { maskDateInput, parseMaskedDate } = await import(
	"../src/features/Hr/ui/datePicker/dateMask.ts"
);

test("маска расставляет точки и режет лишние цифры", () => {
	assert.equal(maskDateInput("17"), "17");
	assert.equal(maskDateInput("1712"), "17.12");
	assert.equal(maskDateInput("17121999"), "17.12.1999");
	assert.equal(maskDateInput("17.12.19995"), "17.12.1999");
	assert.equal(maskDateInput("ab17-12"), "17.12");
});

test("полная дата превращается в ГГГГ-ММ-ДД", () => {
	assert.equal(parseMaskedDate("17.12.1999"), "1999-12-17");
	assert.equal(parseMaskedDate("29.02.2000"), "2000-02-29");
});

test("недописанная и несуществующая дата отклоняется", () => {
	assert.equal(parseMaskedDate("17.12.19"), null);
	assert.equal(parseMaskedDate("31.02.1999"), null);
	assert.equal(parseMaskedDate("29.02.1999"), null);
	assert.equal(parseMaskedDate("00.13.1999"), null);
});
