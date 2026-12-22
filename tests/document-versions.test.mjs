// Номера версий письма приходят и числом, и строкой («1.0», «v1»). Как дробные
// числа «1.10» и «1.1» совпадают, и десятая правка вставала раньше девятой.
import test from "node:test";
import assert from "node:assert/strict";

const { compareVersionNumbers, isSameVersionNumber } = await import(
  "../src/entities/correspondence/documentVersions/versionNumber.ts"
);
const { initialsOf } = await import("../src/entities/correspondence/workflow/initials.ts");

test("версии сортируются по частям номера", () => {
  const sorted = ["1.10", "2.0", "1.9", "v1.2", 1, "1.11"].sort(compareVersionNumbers);
  assert.deepEqual(sorted, [1, "v1.2", "1.9", "1.10", "1.11", "2.0"]);
});

test("нераспознанный номер не ломает порядок остальных", () => {
  const sorted = ["1.10", "черновик", "1.9", null].sort(compareVersionNumbers);
  assert.deepEqual(sorted, ["черновик", null, "1.9", "1.10"]);
});

test("номер совпадает независимо от типа и записи", () => {
  for (const same of ["1", 1, "v1", "1.0", "Версия 1.0"]) {
    assert.equal(isSameVersionNumber(same, "1"), true, String(same));
  }
  assert.equal(isSameVersionNumber("1.10", "1.1"), false);
  assert.equal(isSameVersionNumber("1", "2"), false);
});

test("пустые номера ни с чем не совпадают", () => {
  assert.equal(isSameVersionNumber(undefined, undefined), false);
  assert.equal(isSameVersionNumber(1, undefined), false);
  assert.equal(isSameVersionNumber(0, undefined), false);
});

test("инициалы: первые буквы двух слов, регистр не меняется", () => {
  assert.equal(initialsOf("Иванов Иван Иванович"), "ИИ");
  assert.equal(initialsOf("иванов Пётр"), "иП");
  assert.equal(initialsOf("Иванов"), "И");
  assert.equal(initialsOf("  Иванов   Пётр "), "ИП");
});

test("инициалы пустого ФИО — пустая строка", () => {
  for (const empty of ["", "   ", null, undefined]) assert.equal(initialsOf(empty), "");
});
