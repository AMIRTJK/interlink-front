import { useCallback, useSyncExternalStore } from "react";
import { getSessionStatus, isLocallyLocked, subscribeSession } from "@shared/lib";
import type { TUnlockResult } from "../lockModel";
import { openLockChoice } from "../lib/lockChoiceStore";
import { unlockLocally } from "./localLock";
import { unlockSession } from "./sessionLockApi";

export interface ISessionLock {
  isLocked: boolean;
  lock: () => void;
  unlock: (password: string) => Promise<TUnlockResult>;
}

export const useSessionLock = (): ISessionLock => {
  const status = useSyncExternalStore(subscribeSession, getSessionStatus);
  const unlock = useCallback(
    (password: string) =>
      isLocallyLocked() ? unlockLocally(password) : unlockSession(password),
    [],
  );

  return { isLocked: status === "locked", lock: openLockChoice, unlock };
};
