import { Popover } from "antd";
import { Download, FileText, Sheet } from "lucide-react";
import { ToolButton } from "@shared/ui";
import { showNotReady } from "../../../lib";

const FORMATS = [
  { format: "pdf", title: "PDF", icon: FileText },
  { format: "xlsx", title: "Excel", icon: Sheet },
  { format: "docx", title: "Word", icon: FileText },
] as const;

export const ExportMenu = () => (
  <Popover
    trigger="click"
    placement="bottom"
    arrow={false}
    content={
      <div className="w-72 p-2">
        <h2 className="text-base font-semibold text-zinc-800 dark:text-slate-100">
          Экспорт структуры
        </h2>
        <p className="mb-3 mt-1 text-xs leading-5 text-zinc-500 dark:text-slate-400">
          Вся организация, включая свёрнутые ветки. PDF — схема и реестр; Word — схема и таблица;
          Excel — структура и сотрудники.
        </p>
        <div className="grid gap-1">
          {FORMATS.map(({ format, title, icon: Icon }) => (
            <button
              key={format}
              type="button"
              onClick={() => showNotReady("Выгрузка штатного расписания")}
              className="flex h-9 items-center gap-2 rounded-xl px-4 text-sm font-medium text-zinc-800 hover:bg-th-accent-500/10 dark:text-slate-100"
            >
              <Icon className="size-4" />
              {title}
              <span className="ml-auto text-xs text-zinc-500 dark:text-slate-400">.{format}</span>
            </button>
          ))}
        </div>
      </div>
    }
  >
    <span className="inline-flex">
      <ToolButton label="Экспорт структуры" icon={Download} />
    </span>
  </Popover>
);
