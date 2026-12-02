import type { ReactNode } from "react";
import { If } from "@shared/ui";
import { Loader } from "@shared/ui/Loader";
import { useSessionLifecycle } from "../lib/useSessionLifecycle";
import { SessionCheckFailed } from "./SessionCheckFailed";
import { LockChoiceModal } from "./LockChoiceModal";
import { SessionLockGate } from "./SessionLockGate";

interface IProps {
  children: ReactNode;
}

/**
 * Пускает в приложение, только когда сервер подтвердил, что сеанс открыт.
 * Содержимое не прячется под экраном блокировки, а размонтируется: данных нет
 * в DOM, фоновые запросы остановлены, WebSocket закрыт.
 */
export const SessionGuard = ({ children }: IProps) => {
  const status = useSessionLifecycle();

  return (
    <>
      {status === "unlocked" && children}
      <If is={status === "checking"}>
        <Loader fullScreen />
      </If>
      <If is={status === "unavailable"}>
        <SessionCheckFailed />
      </If>
      <If is={status === "unlocked"}>
        <LockChoiceModal />
      </If>
      <SessionLockGate />
    </>
  );
};
