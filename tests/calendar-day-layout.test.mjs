// Сетка недели и дня: раньше пересекающиеся события рисовались одно поверх
// другого и были видны не все, а событие за полночь получало отрицательную высоту.
import test from "node:test";
import assert from "node:assert/strict";

const { layoutDay, getEventRange, MINUTES_IN_DAY } = await import(
  "../src/widgets/Calendar/lib/dayLayout.ts"
);

const OPTIONS = { maxLanes: 2, minDuration: 30 };
const event = (id, time, endTime) => ({ id, time, endTime });

test("пересекающиеся события стоят на разных дорожках", () => {
  const items = layoutDay([event("a", "09:00", "10:00"), event("b", "09:30", "10:30")], OPTIONS);
  assert.deepEqual(items.map(({ lane, lanes }) => [lane, lanes]), [[0, 2], [1, 2]]);
});

test("событие встык с предыдущим занимает всю ширину", () => {
  const items = layoutDay([event("a", "09:00", "10:00"), event("b", "10:00", "11:00")], OPTIONS);
  assert.deepEqual(items.map(({ lanes }) => lanes), [1, 1]);
});

test("лишние события собираются в «+N», ни одно не теряется", () => {
  const events = ["a", "b", "c", "d"].map((id) => event(id, "09:00", "10:00"));
  const items = layoutDay(events, OPTIONS);
  assert.deepEqual(items.map(({ kind, lane }) => [kind, lane]), [["event", 0], ["more", 1]]);
  assert.equal(items[1].events.length, 3);
  assert.equal(items.flatMap((item) => item.events).length, events.length);
});

test("одиночное событие на последней дорожке остаётся обычным", () => {
  const items = layoutDay(
    [
      event("long", "09:00", "14:00"),
      event("b", "09:00", "10:00"),
      event("c", "09:30", "10:00"),
      event("d", "12:00", "13:00"),
    ],
    OPTIONS,
  );
  const last = items.find((item) => item.events.some(({ id }) => id === "d"));
  assert.deepEqual([last.kind, last.events.length], ["event", 1]);
});

test("на одной дорожке события не накладываются", () => {
  const events = Array.from({ length: 40 }, (_, i) => {
    const start = (i * 37) % 1380;
    const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
    return event(String(i), toTime(start), toTime(Math.min(start + 15 + ((i * 13) % 90), 1439)));
  });
  for (const maxLanes of [2, 6]) {
    const items = layoutDay(events, { maxLanes, minDuration: 30 });
    assert.equal(items.flatMap((item) => item.events).length, events.length);
    items.forEach((a, i) =>
      items.slice(i + 1).forEach((b) => {
        const overlaps = a.start < b.end && b.start < a.end;
        assert.ok(!overlaps || a.lanes === b.lanes, "пересекающиеся делят ширину одинаково");
        assert.ok(!overlaps || a.lane !== b.lane, "дорожки пересеклись");
      }),
    );
  }
});

test("конец за полночь обрезается по концу суток", () => {
  assert.deepEqual(getEventRange(event("a", "23:00", "01:00")), { start: 1380, end: MINUTES_IN_DAY });
  const [item] = layoutDay([event("b", "23:55", "23:59")], OPTIONS);
  assert.deepEqual([item.start, item.end], [MINUTES_IN_DAY - 30, MINUTES_IN_DAY]);
});

test("без конца событие длится час, битое время не роняет сетку", () => {
  assert.deepEqual(getEventRange(event("a", "09:00")), { start: 540, end: 600 });
  assert.deepEqual(getEventRange(event("a", "23:30")), { start: 1410, end: MINUTES_IN_DAY });
  assert.deepEqual(getEventRange(event("a", "")), { start: 0, end: 60 });
});
