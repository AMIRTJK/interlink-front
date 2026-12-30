// Стекло — постоянная часть дизайна: новая белая панель, карточка или окно без
// класса `ui-glass*` выпадает из общего вида. Правило — AGENTS.md §11.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Файл → причина, по которой его светлая поверхность остаётся без стекла.
const NO_DARK_THEME = "нет тёмной темы: на тёмном стекле тёмный текст пропадёт";
const PAPER = "«бумага» документа остаётся сплошной";
const LIST_ROW = "строка списка: размытие на каждой строке дорого и стирает наведение";
const EXEMPT = new Map([
  [
    "src/widgets/CreateInternalCorrespondence/ui/CreateInternalCorrespondence.tsx",
    "целиком закрыт шапкой и холстом, а стекло сдвинуло бы fixed-окна внутри",
  ],
  ["src/widgets/CorrespondenceForm/ui.tsx", NO_DARK_THEME],
  ["src/features/visa-form/visaForm/VisaAttachmentsList.tsx", NO_DARK_THEME],
  ["src/features/executor-structure/executorStructure/DepartmentSection.tsx", NO_DARK_THEME],
  ["src/features/executor-structure/executorStructure/UserSection.tsx", NO_DARK_THEME],
  ["src/widgets/Hr/Orders/server/ui/OrderDetailModal.tsx", PAPER],
  ["src/features/Profile/ui/MfaModal.tsx", "белая подложка QR-кода нужна для сканирования"],
  ["src/features/Profile/ui/tabs/files/preview/DocPreview.tsx", PAPER],
  ["src/features/Profile/ui/tabs/files/preview/ExcelPreview.tsx", PAPER],
  ["src/features/Profile/ui/tabs/files/preview/MediaPreview.tsx", PAPER],
  ["src/features/Profile/ui/tabs/analytics/ui/AnalyticsEventsList.tsx", LIST_ROW],
  ["src/features/Profile/ui/tabs/analytics/ui/AnalyticsTasksList.tsx", LIST_ROW],
  [
    "src/widgets/layout/ui/header/headerModel.ts",
    "у кнопок шапки своё размытие, а важная заливка перебила бы стили borderlessNav.css",
  ],
]);

// Экраны до входа и блокировка живут на своём «космосе»; песочницы не в сборке.
const SKIPPED_DIRS = [
  "src/pages/Auth",
  "src/widgets/AuthWelcome",
  "src/features/Profile/ui/DesktopMode",
  "src/widgets/NewProfileDesign",
  "src/widgets/DesignTaskCode",
  "src/widgets/NewDesignAccess",
  "src/widgets/NewChatDesign",
];

const walk = (dir, out = []) => {
  if (SKIPPED_DIRS.includes(dir)) return out;
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = path.posix.join(dir, name);
    if (fs.statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (/\.tsx?$/.test(name)) out.push(rel);
  }
  return out;
};

// Поверхность — светлая заливка, крупное скругление и край (рамка или тень).
// Мелкие кнопки, поля и бегунки переключателей под это не попадают.
const isBareSurface = (classes) =>
  /(?:^|\s)bg-white(?:\/\d+)?!?(?=\s|$)/.test(classes) &&
  /(?:^|\s)rounded-(?:2xl|3xl|\[[^\]]+\])!?(?=\s|$)/.test(classes) &&
  /(?:^|\s)(?:border|shadow(?:-(?:sm|md|lg|xl|2xl|\[[^\]]+\]))?)!?(?=\s|$)/.test(classes) &&
  !/(?:^|\s)ui-glass(?:-soft|-overlay|-tint)?(?=\s|$)/.test(classes);

test("каждая светлая поверхность помечена стеклом", () => {
  const hits = walk("src")
    .filter((rel) => !EXEMPT.has(rel))
    .flatMap((rel) =>
      fs
        .readFileSync(path.join(ROOT, rel), "utf8")
        .split("\n")
        .flatMap((line, i) =>
          [...line.matchAll(/(["'`])((?:(?!\1).)*)\1/g)].some((match) => isBareSurface(match[2]))
            ? [`${rel}:${i + 1}`]
            : [],
        ),
    );
  assert.deepEqual(hits, [], "добавьте класс стекла (AGENTS.md §11):\n" + hits.join("\n"));
});

test("в списке исключений нет удалённых файлов", () => {
  const missing = [...EXEMPT.keys()].filter((rel) => !fs.existsSync(path.join(ROOT, rel)));
  assert.deepEqual(missing, []);
});
