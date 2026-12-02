// Топики чата: форма ответа сервера описана не полностью, поэтому разбор обязан
// пережить разные виды страниц и не потерять топики после первой; ленты топиков
// живут в кэше раздельно, и сообщение не должно попасть в чужую.
import test from "node:test";
import assert from "node:assert/strict";

const { collectTopics, mergeTopics, normalizeTopic, parseEventTopicId, parseTopicId, parseTopicsPage } =
  await import("../src/widgets/Chat/api/topics/topicsParser.ts");
const { buildFeedParams, isFeedKey, isMessageInTopic } = await import(
  "../src/widgets/Chat/api/topics/topicFeed.ts"
);
const { canMoveToTopic, resolveActiveTopicId } = await import(
  "../src/widgets/Chat/lib/chatTopics.ts"
);

const raw = (id) => ({ id, title: `T${id}` });
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => raw(from + i));
const topic = (id, status = "open") => ({ id, title: `T${id}`, status, is_default: false });

test("id топика: null — «Общий», отсутствие поля — неизвестно", () => {
  assert.equal(parseTopicId(null), null);
  assert.equal(parseTopicId(undefined), undefined);
  assert.equal(parseTopicId("12"), 12);
  assert.equal(parseTopicId("abc"), undefined);
});

test("топик события берётся из сообщения, затем из самого события", () => {
  assert.equal(parseEventTopicId({ message: { topic_id: null }, topic_id: 5 }), null);
  assert.equal(parseEventTopicId({ message: {}, topic_id: 5 }), 5);
  assert.equal(parseEventTopicId({}), undefined);
});

test("топик без статуса получает статус запрошенного списка", () => {
  assert.equal(normalizeTopic(raw(1), "closed").status, "closed");
  assert.equal(normalizeTopic({ ...raw(1), status: "open" }, "closed").status, "open");
  assert.equal(normalizeTopic({ topic: raw(7) }).id, 7);
  assert.equal(normalizeTopic({ title: "без id" }), null);
  assert.equal(normalizeTopic(null), null);
});

test("следующая страница распознаётся в разных видах ответа", () => {
  const next = (payload) => parseTopicsPage(payload, 1, 2).next;
  const data = range(1, 2);
  assert.deepEqual(next({ data: { data, current_page: 1, last_page: 2 } }), { page: 2 });
  assert.deepEqual(next({ data, meta: { current_page: 1, last_page: 3 } }), { page: 2 });
  assert.equal(next({ data: { data, current_page: 1, last_page: 1 } }), null);
  assert.deepEqual(next({ data: { data, next_cursor: "abc" } }), { cursor: "abc" });
  assert.deepEqual(next({ data, links: { next: "/x?page=2" } }), { page: 2 });
  assert.equal(next({ data: { data, next_page_url: null } }), null);
  assert.deepEqual(next({ data }), { page: 2 });
  assert.equal(next({ data: range(1, 1) }), null);
});

test("загружаются все страницы, а не только первая", async () => {
  const requested = [];
  const topics = await collectTopics(
    async ({ page }) => {
      requested.push(page);
      const data = page === 1 ? range(1, 30) : range(31, 35);
      return { success: true, data: { data, current_page: page, last_page: 2 } };
    },
    "open",
    30,
  );
  assert.deepEqual(requested, [1, 2]);
  assert.equal(topics.length, 35);
});

test("курсорная выдача тоже собирается целиком", async () => {
  const topics = await collectTopics(
    async ({ cursor }) =>
      cursor ? { data: { data: range(3, 3) } } : { data: { data: range(1, 2), next_cursor: "n" } },
    "open",
    2,
  );
  assert.deepEqual(topics.map(({ id }) => id), [1, 2, 3]);
});

test("сервер, повторяющий одну страницу, не зацикливает загрузку", async () => {
  let calls = 0;
  await collectTopics(
    async () => {
      calls += 1;
      return range(1, 2);
    },
    "open",
    2,
  );
  assert.equal(calls, 2);
});

test("закрытые топики идут после открытых, дубли схлопываются", () => {
  const merged = mergeTopics([topic(1, "closed"), topic(2)], [topic(1, "closed"), topic(3, "closed")]);
  assert.deepEqual(merged.map(({ id }) => id), [2, 1, 3]);
});

test("у лент разных топиков разные ключи кэша", () => {
  const url = "/messages";
  const key = (id) => [url, buildFeedParams(40, id), true];
  assert.deepEqual(buildFeedParams(40, null), { per_page: 40 });
  assert.notDeepEqual(key(1), key(2));
  assert.ok(isFeedKey(key(null), url, [null]));
  assert.ok(!isFeedKey(key(1), url, [null, 2]));
  assert.ok(isFeedKey(key(1), url));
  assert.ok(!isFeedKey(key(1), "/other"));
});

test("сообщение видно только в ленте своего топика", () => {
  assert.ok(isMessageInTopic(1, 1));
  assert.ok(!isMessageInTopic(2, 1));
  assert.ok(!isMessageInTopic(2, null));
  assert.ok(!isMessageInTopic(null, 1));
  assert.ok(isMessageInTopic(undefined, 1));
});

test("удалённый топик сменяется «Общим», но не раньше загрузки списка", () => {
  assert.equal(resolveActiveTopicId(5, [topic(5)], true), 5);
  assert.equal(resolveActiveTopicId(5, [topic(6)], true), null);
  assert.equal(resolveActiveTopicId(5, [], false), 5);
  assert.equal(resolveActiveTopicId(undefined, [], true), null);
});

test("перенос доступен только в другой открытый топик", () => {
  assert.ok(canMoveToTopic(topic(2), 1));
  assert.ok(!canMoveToTopic(topic(1), 1));
  assert.ok(!canMoveToTopic(topic(2, "closed"), 1));
  assert.ok(canMoveToTopic({ ...topic(null), is_default: true }, 1));
});
