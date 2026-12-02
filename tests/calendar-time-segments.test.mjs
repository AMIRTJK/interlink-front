// Поле времени события: 24 часа, только 00–23 и 00–59, двоеточие вручную не вводится.
import test from "node:test";
import assert from "node:assert/strict";

const { SEGMENT_OPTIONS, filterSegmentOptions, parseTimeText, sanitizeSegment } = await import(
  "../src/features/Calendar/lib/timeSegments.ts"
);

test("варианты — ровно 00–23 и 00–59", () => {
  assert.equal(SEGMENT_OPTIONS.hour.length, 24);
  assert.equal(SEGMENT_OPTIONS.hour.at(-1), "23");
  assert.equal(SEGMENT_OPTIONS.minute.length, 60);
  assert.equal(SEGMENT_OPTIONS.minute.at(-1), "59");
});

test("недопустимый ввод отклоняется", () => {
  for (const raw of ["24", "29", "99", "1a", ":", "-1", "123"]) {
    assert.equal(sanitizeSegment(raw, "hour"), null, raw);
  }
  assert.equal(sanitizeSegment("60", "minute"), null);
  assert.equal(sanitizeSegment("23", "hour"), "23");
  assert.equal(sanitizeSegment("33", "minute"), "33");
  assert.equal(sanitizeSegment("", "hour"), "");
});

test("список сужается по набранному", () => {
  assert.deepEqual(filterSegmentOptions("23", "hour"), ["23"]);
  assert.deepEqual(filterSegmentOptions("2", "hour"), ["02", "20", "21", "22", "23"]);
  assert.deepEqual(filterSegmentOptions("7", "minute"), ["07"]);
  assert.deepEqual(filterSegmentOptions("33", "minute"), ["33"]);
  assert.equal(filterSegmentOptions("", "minute").length, 60);
});

test("любой допустимый ввод даёт хотя бы один вариант", () => {
  for (const segment of ["hour", "minute"]) {
    for (let i = 0; i < 100; i += 1) {
      const raw = sanitizeSegment(String(i), segment);
      if (raw !== null) assert.ok(filterSegmentOptions(raw, segment).length > 0, `${segment} ${raw}`);
    }
  }
});

test("вставка времени целиком", () => {
  assert.deepEqual(parseTimeText("23:33"), { hour: "23", minute: "33" });
  assert.deepEqual(parseTimeText(" 9.05 "), { hour: "09", minute: "05" });
  assert.deepEqual(parseTimeText("2333"), { hour: "23", minute: "33" });
  for (const text of ["24:00", "12:60", "abc", "23", "12:3"]) {
    assert.equal(parseTimeText(text), null, text);
  }
});
