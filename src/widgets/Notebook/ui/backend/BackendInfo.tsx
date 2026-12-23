import { Check, HardDrive, ServerCog } from "lucide-react";
import { Popover } from "antd";
import { cn } from "@shared/lib";
import { FOCUS_RING, ROW, ROW_IDLE } from "../common/styles";
import { BACKEND_TEXTS, LOCAL_ONLY, ON_SERVER } from "./backendGaps";

const GROUPS = [
  { title: BACKEND_TEXTS.onServer, items: ON_SERVER, Icon: Check },
  { title: BACKEND_TEXTS.localOnly, items: LOCAL_ONLY, Icon: HardDrive },
];

const content = (
  <div className="flex max-w-80 flex-col gap-4 text-sm text-slate-700 dark:text-slate-200">
    {GROUPS.map(({ title, items, Icon }) => (
      <section key={title}>
        <h4 className="m-0 mb-1.5 text-sm font-semibold text-slate-900 dark:text-white">{title}</h4>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {items.map((item) => (
            <li key={item} className="flex gap-2 leading-5">
              <Icon size={14} aria-hidden className="mt-[3px] shrink-0 opacity-70" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    ))}
    <p className="m-0 leading-5">{BACKEND_TEXTS.consequence}</p>
  </div>
);

interface IProps {
  /** Свёрнутая колонка: только значок. */
  isCompact?: boolean;
}

/** Что уже на сервере, а что ждёт бэкенда. */
export const BackendInfo = ({ isCompact = false }: IProps) => (
  <Popover trigger="click" placement="topLeft" title={BACKEND_TEXTS.title} content={content}>
    <button
      type="button"
      aria-label={BACKEND_TEXTS.title}
      className={cn(
        ROW,
        ROW_IDLE,
        FOCUS_RING,
        "h-10 text-sm",
        isCompact && "size-10 justify-center px-0",
      )}
    >
      <ServerCog size={17} aria-hidden className="shrink-0 text-amber-700 dark:text-amber-300" />
      {!isCompact && BACKEND_TEXTS.title}
    </button>
  </Popover>
);
