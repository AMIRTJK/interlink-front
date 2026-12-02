import { tokenControl } from "../tokenControl";
import {
  LOCAL_LOCK_STORAGE_KEY,
  SESSION_LOCK_STORAGE_KEY,
  getSessionFingerprint,
  reduceSession,
  type ISessionState,
  type TSessionEvent,
  type TSessionStatus,
} from "./model";

// Хранилище вне React: состояние нужно и http-интерцептору, и тостам. Источник
// правды — сервер; localStorage лишь подсказывает вкладкам, что пора
// заблокироваться, и никогда не снимает блокировку.

const listeners = new Set<() => void>();

const hasLockHint = (token: string) =>
  localStorage.getItem(SESSION_LOCK_STORAGE_KEY) === getSessionFingerprint(token);

const readInitialStatus = (token: string | null): TSessionStatus => {
  if (!token) return "unlocked";
  return hasLockHint(token) ? "locked" : "checking";
};

let ownerToken = tokenControl.get();
let state: ISessionState = { status: readInitialStatus(ownerToken), revision: 0 };

// Блокировка относится к токену. Новый токен появляется только после входа по
// паролю, поэтому сеанс открыт; если сервер решит иначе, он ответит 423.
const syncOwner = () => {
  const token = tokenControl.get();
  if (token === ownerToken) return;
  ownerToken = token;
  state = { status: "unlocked", revision: state.revision + 1 };
};

const writeHint = (status: TSessionStatus) => {
  if (!ownerToken) return;
  if (status === "locked") {
    localStorage.setItem(SESSION_LOCK_STORAGE_KEY, getSessionFingerprint(ownerToken));
  } else if (status === "unlocked" && hasLockHint(ownerToken)) {
    localStorage.removeItem(SESSION_LOCK_STORAGE_KEY);
  }
};

const emit = () => listeners.forEach((listener) => listener());

export const dispatchSession = (event: TSessionEvent) => {
  const previous = state;
  syncOwner();
  const next = reduceSession(state, event);
  if (next === previous) return;
  state = next;
  writeHint(next.status);
  emit();
};

/** Временно: накладывается поверх серверного состояния и от него не зависит. */
export const isLocallyLocked = (): boolean => {
  const token = tokenControl.get();
  return (
    !!token &&
    localStorage.getItem(LOCAL_LOCK_STORAGE_KEY) === getSessionFingerprint(token)
  );
};

export const setLocallyLocked = (isLocked: boolean) => {
  const token = tokenControl.get();
  if (isLocked && token) {
    localStorage.setItem(LOCAL_LOCK_STORAGE_KEY, getSessionFingerprint(token));
  } else {
    localStorage.removeItem(LOCAL_LOCK_STORAGE_KEY);
  }
  emit();
};

export const getSessionStatus = (): TSessionStatus => {
  syncOwner();
  return isLocallyLocked() ? "locked" : state.status;
};

export const getSessionRevision = (): number => {
  syncOwner();
  return state.revision;
};

export const isSessionLocked = () => getSessionStatus() === "locked";

export const subscribeSession = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/**
 * Сигналы от других вкладок (событие storage приходит только в них).
 * Блокировке верим сразу, а снятие отдаём на проверку серверу.
 */
export const listenSessionSignals = (onUnlockSignal: () => void) => {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_LOCK_STORAGE_KEY) return emit();
    if (event.key !== SESSION_LOCK_STORAGE_KEY && event.key !== null) return;
    const token = tokenControl.get();
    if (!token) return;
    if (hasLockHint(token)) dispatchSession({ type: "lock" });
    else if (isSessionLocked()) onUnlockSignal();
  };
  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
};
