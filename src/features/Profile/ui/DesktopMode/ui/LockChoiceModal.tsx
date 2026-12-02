import { useSyncExternalStore } from "react";
import { Modal } from "antd";
import { MonitorSmartphone, Server } from "lucide-react";
import { LOCK_CHOICE_TEXTS } from "../lockModel";
import { lockLocally } from "../api/localLock";
import { lockSession } from "../api/sessionLockApi";
import {
  closeLockChoice,
  readLockChoice,
  subscribeLockChoice,
} from "../lib/lockChoiceStore";

const OPTIONS = [
  {
    key: "server",
    Icon: Server,
    title: LOCK_CHOICE_TEXTS.server,
    hint: LOCK_CHOICE_TEXTS.serverHint,
    run: () => void lockSession(),
  },
  {
    key: "local",
    Icon: MonitorSmartphone,
    title: LOCK_CHOICE_TEXTS.local,
    hint: LOCK_CHOICE_TEXTS.localHint,
    run: lockLocally,
  },
];

/** Временное окно: убрать вместе с localLock, когда auth/lock заработает на сервере. */
export const LockChoiceModal = () => {
  const isOpen = useSyncExternalStore(subscribeLockChoice, readLockChoice);

  const handleSelect = (run: () => void) => {
    closeLockChoice();
    run();
  };

  return (
    <Modal
      open={isOpen}
      onCancel={closeLockChoice}
      footer={null}
      title={LOCK_CHOICE_TEXTS.title}
      destroyOnHidden
      centered
    >
      <div className="flex flex-col gap-3 pt-2">
        {OPTIONS.map(({ key, Icon, title, hint, run }) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSelect(run)}
            className="flex items-center gap-3 p-4 rounded-2xl text-left cursor-pointer border border-zinc-200 dark:border-th-high bg-white dark:bg-th-raised transition-colors hover:border-th-accent-500 focus-visible:outline-2 focus-visible:outline-th-accent-400"
          >
            <Icon size={22} aria-hidden className="shrink-0 text-th-accent-600 dark:text-th-accent-400" />
            <span>
              <span className="block text-sm font-semibold text-zinc-900 dark:text-slate-100">
                {title}
              </span>
              <span className="block mt-0.5 text-xs text-zinc-500 dark:text-slate-400">
                {hint}
              </span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
};
