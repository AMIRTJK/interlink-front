// Тема красит только акцентные элементы. Тёмный фон раньше подмешивал цвет
// темы, и при её смене в тёмном режиме менялся весь фон, а в светлом — нет.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = fs.readFileSync(path.join(ROOT, "src/app/styles/theme.css"), "utf8");

test("уровни тёмной поверхности не зависят от акцента", () => {
	const levels = css.match(/--th-dark-(deep|base|raised|high|higher):[^;]+;/g) ?? [];
	assert.equal(levels.length, 5);
	for (const decl of levels) assert.doesNotMatch(decl, /accent/, decl);
});

test("тёмный фон, поверхности и границы одинаковы во всех темах", async () => {
	const { buildThemeTokens, getDarkSurfaceColors } = await import(
		"../src/shared/config/theme.ts"
	);
	const keys = ["blue", "emerald", "sunset", "purple", "fury", "galaxy"];
	const pick = (key) => {
		const t = buildThemeTokens(key, true);
		return [t["--th-surface-rgb"], t["--th-surface-2-rgb"], t["--th-border-rgb"]];
	};
	const first = pick(keys[0]);
	for (const key of keys) assert.deepEqual(pick(key), first, key);
	assert.equal(getDarkSurfaceColors().raised, "rgb(24, 30, 46)");
});
