// Блокировка сеанса: переходы состояния, распознавание 423 и разбор отказов unlock.
import test from "node:test";
import assert from "node:assert/strict";

const {
  reduceSession,
  isSessionLockedResponse,
  readServerLock,
  isRequestAllowed,
  getSessionFingerprint,
} = await import("../src/shared/lib/sessionLock/model.ts");
const { resolveUnlockFailure, getSecondsLeft } = await import(
  "../src/features/Profile/ui/DesktopMode/lib/unlockFailure.ts"
);

const at = (status, revision = 0) => ({ status, revision });

test("до ответа me сеанс закрыт, ответ его открывает или блокирует", () => {
  const server = (isLocked) => ({ type: "serverState", isLocked, sentRevision: 0 });
  assert.deepEqual(reduceSession(at("checking"), server(false)), at("unlocked"));
  assert.deepEqual(reduceSession(at("checking"), server(null)), at("unlocked"));
  assert.deepEqual(reduceSession(at("checking"), server(true)), at("locked", 1));
});

test("ошибка me закрывает только ожидание, повтор возвращает его", () => {
  const failed = reduceSession(at("checking"), { type: "checkFailed" });
  assert.equal(failed.status, "unavailable");
  assert.equal(reduceSession(failed, { type: "checkStarted" }).status, "checking");
  for (const status of ["locked", "unlocked"]) {
    assert.equal(reduceSession(at(status), { type: "checkFailed" }).status, status);
    assert.equal(reduceSession(at(status), { type: "checkStarted" }).status, status);
  }
});

test("опоздавший me, отправленный до блокировки, её не снимает", () => {
  const locked = reduceSession(at("unlocked"), { type: "lock" });
  const late = { type: "serverState", isLocked: false, sentRevision: 0 };
  assert.equal(reduceSession(locked, late), locked);
});

test("опоздавший 423, отправленный до разблокировки, не блокирует снова", () => {
  const unlocked = reduceSession(at("locked", 1), { type: "unlock" });
  assert.deepEqual(unlocked, at("unlocked", 2));
  assert.equal(reduceSession(unlocked, { type: "rejected", sentRevision: 1 }), unlocked);
  assert.equal(reduceSession(unlocked, { type: "rejected", sentRevision: 2 }).status, "locked");
});

test("me без is_locked не снимает блокировку, свежий me — снимает", () => {
  const locked = at("locked", 1);
  const server = (isLocked) => ({ type: "serverState", isLocked, sentRevision: 1 });
  assert.equal(reduceSession(locked, server(null)), locked);
  assert.equal(reduceSession(locked, server(false)).status, "unlocked");
});

test("несколько 423 подряд не меняют состояние повторно", () => {
  const locked = reduceSession(at("unlocked"), { type: "rejected", sentRevision: 0 });
  assert.equal(reduceSession(locked, { type: "rejected", sentRevision: 0 }), locked);
  assert.equal(reduceSession(locked, { type: "lock" }), locked);
});

test("423 распознаётся по коду и без читаемого тела", () => {
  assert.equal(isSessionLockedResponse(423, { code: "SESSION_LOCKED" }), true);
  assert.equal(isSessionLockedResponse(423, new Blob(["{}"])), true);
  assert.equal(isSessionLockedResponse(423, undefined), true);
  assert.equal(isSessionLockedResponse(423, { code: "DOCUMENT_LOCKED" }), false);
  assert.equal(isSessionLockedResponse(403, { code: "SESSION_LOCKED" }), false);
});

test("is_locked читается на всех уровнях ответа me", () => {
  assert.equal(readServerLock({ data: { id: 1, is_locked: true } }), true);
  assert.equal(readServerLock({ data: { user: { id: 1, is_locked: true } } }), true);
  assert.equal(readServerLock({ data: { is_locked: false, user: { id: 1 } } }), false);
  assert.equal(readServerLock({ data: { user: { id: 1 } } }), null);
  assert.equal(readServerLock({ success: false, message: "x" }), undefined);
  assert.equal(readServerLock("<html>"), undefined);
});

test("при блокировке проходят только разрешённые метод и адрес", () => {
  const allowed = [{ method: "get", url: "/api/v1/auth/me" }];
  assert.equal(isRequestAllowed("GET", "https://x.tj/api/v1/auth/me?a=1", allowed), true);
  assert.equal(isRequestAllowed(undefined, "/api/v1/auth/me", allowed), true);
  assert.equal(isRequestAllowed("patch", "/api/v1/auth/me", allowed), false);
  assert.equal(isRequestAllowed("get", "/api/v1/auth/me/files", allowed), false);
  assert.equal(isRequestAllowed("get", undefined, allowed), false);
});

test("отпечаток различает токены и не содержит токен", () => {
  assert.notEqual(getSessionFingerprint("1|aaa"), getSessionFingerprint("2|aaa"));
  assert.equal(getSessionFingerprint("1|aaa").includes("aaa"), false);
});

test("422 — неверный пароль, прочее — сбой", () => {
  assert.deepEqual(resolveUnlockFailure(422, {}, undefined), { status: "invalid" });
  assert.deepEqual(resolveUnlockFailure(500, {}, undefined), { status: "failed" });
  assert.deepEqual(resolveUnlockFailure(undefined, undefined, undefined), { status: "failed" });
});

test("429: секунды из тела, затем из заголовка, затем минута", () => {
  const retry = (body, header) => resolveUnlockFailure(429, body, header).retryAfter;
  assert.equal(retry({ code: "UNLOCK_THROTTLED", retry_after: 42 }, "10"), 42);
  assert.equal(retry({}, "10"), 10);
  assert.equal(retry(null, "Wed, 21 Oct 2026 07:28:00 GMT"), 60);
  assert.equal(retry({ retry_after: 0 }, undefined), 60);
});

test("обратный отсчёт округляется вверх и не уходит в минус", () => {
  assert.equal(getSecondsLeft(10_000, 8_500), 2);
  assert.equal(getSecondsLeft(10_000, 10_000), 0);
  assert.equal(getSecondsLeft(10_000, 99_000), 0);
});
