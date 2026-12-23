// Блокнот «Мои заметки»: текст для сервера, выбор между серверной и локальной
// версией страницы, адрес и поиск. Ошибка здесь стоит пользователю его правок.
import test from "node:test";
import assert from "node:assert/strict";

const LIB = "../src/widgets/Notebook/lib";
const { htmlToText, textToHtml, isBlankHtml, getAttachmentIds } = await import(`${LIB}/text.ts`);
const { chooseContent, isSameText, toServerTitle } = await import(`${LIB}/content.ts`);
const { buildPages, resolvePlace, searchPages, sortPages, NO_SECTION } = await import(
  `${LIB}/pages.ts`
);
const { formatPageDate } = await import(`${LIB}/dates.ts`);
const { normalizeLink } = await import(`${LIB}/links.ts`);

const serverNote = (id, patch = {}) => ({
  id,
  title: `Заметка ${id}`,
  description: "",
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
  ...patch,
});
const localNote = (key, patch = {}) => ({
  key,
  noteId: null,
  sectionId: null,
  title: "",
  html: null,
  text: "",
  serverTitle: "",
  serverText: "",
  isPending: false,
  createdAt: 1,
  savedAt: 1,
  backupSavedAt: null,
  ...patch,
});

test("оформленная страница превращается в читаемый текст", () => {
  const html =
    "<h2>План</h2><p>Первый&nbsp;&amp; второй</p>" +
    '<ul data-checklist="true"><li data-checked="true">Готово</li><li data-checked="false">Нет</li></ul>' +
    "<ul><li>Пункт</li></ul><ol><li>Раз</li><li>Два</li></ol>" +
    '<p><a href="https://a.tj/x">Сайт</a> и <a href="https://b.tj">https://b.tj</a></p>' +
    "<p><br></p><blockquote>Строка<br>ещё</blockquote>";
  assert.equal(
    htmlToText(html),
    "План\nПервый & второй\n☑ Готово\n☐ Нет\n• Пункт\n1. Раз\n2. Два\n" +
      "Сайт (https://a.tj/x) и https://b.tj\n\nСтрока\nещё",
  );
});

test("вложения остаются в тексте названием и дают свои id", () => {
  const html =
    '<p><img data-attachment-id="a1" data-name="Схема > 2.png"></p>' +
    '<p><span data-attachment-id="b2" data-name="Отчёт.pdf">Отчёт.pdf</span></p>';
  assert.equal(htmlToText(html), "[Изображение: Схема > 2.png]\n[Файл: Отчёт.pdf]");
  assert.deepEqual(getAttachmentIds(html), ["a1", "b2"]);
  assert.equal(isBlankHtml(html), false);
  assert.equal(isBlankHtml("<p><br></p>"), true);
});

test("текст с сервера не меняется от показа в редакторе", () => {
  for (const text of [
    "Просто <b>текст</b> & знаки",
    "☑ Сделано\n☐ Осталось\n\n• Один\n• Два",
    "5. Нумерация не с единицы\n  отступ",
  ]) {
    assert.equal(htmlToText(textToHtml(text)), text);
  }
  assert.equal(textToHtml(""), "<p><br></p>");
});

test("сравнение текста не замечает пробелов, которые обрезает сервер", () => {
  assert.equal(isSameText("Текст \r\nещё\n", "Текст\nещё"), true);
  assert.equal(isSameText("", null), true);
  assert.equal(toServerTitle("   "), "Без названия");
});

test("оформление показываем, пока текст на сервере прежний", () => {
  const local = localNote("note-1", {
    noteId: 1,
    html: "<p>Текст</p>",
    text: "Текст",
    serverText: "Текст",
    serverTitle: "Заметка 1",
  });
  assert.equal(chooseContent(serverNote(1, { description: "Текст" }), local), "local");
  assert.equal(chooseContent(serverNote(1, { description: "Чужой" }), local), "superseded");
  assert.equal(chooseContent(serverNote(1), undefined), "server");
  assert.equal(chooseContent(serverNote(1), localNote("note-1", { noteId: 1 })), "server");
});

test("неотправленные правки не теряются и не затирают чужие", () => {
  const pending = localNote("note-1", {
    noteId: 1,
    html: "<p>Моё</p>",
    text: "Моё",
    title: "Заметка 1",
    serverText: "Было",
    serverTitle: "Заметка 1",
    isPending: true,
  });
  assert.equal(chooseContent(serverNote(1, { description: "Было" }), pending), "unsent");
  assert.equal(chooseContent(serverNote(1, { description: "Моё" }), pending), "local");
  assert.equal(chooseContent(serverNote(1, { description: "Чужое" }), pending), "superseded");
  assert.equal(chooseContent(null, pending), "unsent");
});

test("страница, получившая id, сохраняет ключ и раздел", () => {
  const draft = { key: "draft-x", sectionId: "s1", createdAt: 5 };
  const [before] = buildPages([], [], new Map(), draft);
  assert.deepEqual([before.key, before.noteId], ["draft-x", null]);

  const after = buildPages([serverNote(7)], [], new Map([[7, "draft-x"]]), draft);
  assert.deepEqual(after.map(({ key, noteId, sectionId }) => [key, noteId, sectionId]), [
    ["draft-x", 7, "s1"],
  ]);
});

test("неотправленная страница видна, а удалённая на сервере — нет", () => {
  const pages = buildPages(
    [serverNote(1)],
    [
      localNote("draft-a", { isPending: true, title: "Черновик" }),
      localNote("note-9", { noteId: 9 }),
    ],
    new Map(),
    null,
  );
  assert.deepEqual(pages.map(({ key }) => key), ["note-1", "draft-a"]);
});

const library = {
  notebooks: [
    { id: "n1", title: "Первый", createdAt: 0 },
    { id: "n2", title: "Второй", createdAt: 1 },
  ],
  sections: [{ id: "s2", notebookId: "n2", title: "Встречи", color: "sky", createdAt: 0 }],
  notes: [],
};
const page = (key, patch = {}) => ({
  key,
  noteId: null,
  sectionId: null,
  title: key,
  text: "",
  createdAt: 0,
  updatedAt: 0,
  ...patch,
});

test("страница из адреса определяет раздел и блокнот", () => {
  const pages = [page("a", { updatedAt: 9 }), page("b", { noteId: 12, sectionId: "s2" })];
  const query = { book: "n1", section: "none", page: "12" };
  const place = resolvePlace(library, pages, query, "updated");
  assert.deepEqual(
    [place.notebook.id, place.section.id, place.page.key],
    ["n2", "s2", "b"],
  );
});

test("устаревший адрес и удалённый раздел не дают пустого экрана", () => {
  const pages = [page("a", { sectionId: "удалён" })];
  const place = resolvePlace(library, pages, { book: "?", section: "?", page: "?" }, "updated");
  assert.equal(place.section.id, NO_SECTION.id);
  assert.equal(place.page.key, "a");
});

test("поиск идёт по заголовку и тексту и показывает раздел", () => {
  const pages = [
    page("a", { title: "Планёрка", text: "Отчёт по проекту", sectionId: "s2" }),
    page("b", { title: "Отчет", sectionId: "s2" }),
  ];
  const { sections } = resolvePlace(library, pages, { book: "n2", section: "s2", page: "" }, "title");
  const hits = searchPages(library, pages, sections, "отчет");
  assert.deepEqual(hits.map((hit) => hit.page.key), ["b", "a"]);
  assert.equal(hits[1].excerpt.match, "Отчёт");
  assert.equal(hits[1].section.title, "Встречи");
  assert.deepEqual(searchPages(library, pages, sections, "отчет нет"), []);
});

test("сортировка по названию понимает числа", () => {
  const pages = [page("a", { title: "Глава 10" }), page("b", { title: "глава 2" })];
  assert.deepEqual(sortPages(pages, "title").map(({ key }) => key), ["b", "a"]);
});

test("подпись даты страницы", () => {
  const now = new Date(2026, 11, 14, 0, 30).getTime();
  assert.equal(formatPageDate(new Date(2026, 11, 14, 0, 1).getTime(), now), "Сегодня");
  assert.equal(formatPageDate(new Date(2026, 11, 13, 23, 59).getTime(), now), "Вчера");
  assert.equal(formatPageDate(new Date(2026, 11, 11).getTime(), now), "11 декабря");
  assert.match(formatPageDate(new Date(2025, 11, 11).getTime(), now), /^11 декабря 2025/);
});

test("в ссылку попадают только http, https и mailto", () => {
  assert.equal(normalizeLink("example.tj/a"), "https://example.tj/a");
  assert.equal(normalizeLink("server:8080/x"), "https://server:8080/x");
  assert.equal(normalizeLink("http://10.0.0.1"), "http://10.0.0.1");
  assert.equal(normalizeLink("a@b.tj"), "mailto:a@b.tj");
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "file:///c", "", "два слова"]) {
    assert.equal(normalizeLink(bad), null, bad);
  }
});
