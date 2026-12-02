import { WifiOff } from "lucide-react";
import { useLogout } from "@shared/lib";
import { SESSION_CHECK_TEXTS } from "../lockModel";
import { checkSession } from "../api/sessionLockApi";

/** auth/me не загрузился: без ответа сервера данные портала не показываем. */
export const SessionCheckFailed = () => {
  const handleLogout = useLogout();

  return (
    <div
      role="alert"
      className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center bg-white dark:bg-th-base"
    >
      <WifiOff size={36} aria-hidden className="text-th-accent-600 dark:text-th-accent-400" />
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-slate-100">
        {SESSION_CHECK_TEXTS.title}
      </h1>
      <p className="text-sm text-zinc-500 dark:text-slate-400">
        {SESSION_CHECK_TEXTS.description}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => void checkSession()}
          className="px-5 py-2 rounded-full text-sm font-medium cursor-pointer bg-th-accent-600 hover:bg-th-accent-700 text-white transition-colors focus-visible:outline-2 focus-visible:outline-th-accent-400"
        >
          {SESSION_CHECK_TEXTS.retry}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="px-5 py-2 rounded-full text-sm font-medium cursor-pointer border border-zinc-200 dark:border-th-high text-zinc-700 dark:text-slate-300 transition-colors hover:bg-zinc-100 dark:hover:bg-th-raised focus-visible:outline-2 focus-visible:outline-th-accent-400"
        >
          {SESSION_CHECK_TEXTS.logout}
        </button>
      </div>
    </div>
  );
};
