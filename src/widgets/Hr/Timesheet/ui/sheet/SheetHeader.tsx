import { Dropdown } from "antd";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { cn } from "@shared/lib";
import { ToolButton } from "@shared/ui";
import { showNotReady } from "../../lib";
import type { TSheetStatus } from "../../model";
import { SheetStatusBadge } from "../common/Badges";
import { HOVER, SURFACE, TEXT } from "../common/classes";
import { printSheet } from "./printSheet";

interface IProps {
  title: string;
  status: TSheetStatus | null;
  isEditable: boolean;
  onBack: () => void;
}

const EXPORT_MENU = {
  items: [
    { key: "xlsx", label: "Excel .xlsx" },
    { key: "csv", label: "CSV .csv" },
  ],
  onClick: () => showNotReady("Выгрузка табеля"),
};

export const SheetHeader = ({ title, status, isEditable, onBack }: IProps) => (
  <div
    data-print-hide
    className={cn(SURFACE, "flex flex-wrap items-center gap-3 rounded-3xl px-5 py-4 shadow-xs")}
  >
    <button
      type="button"
      aria-label={`К табелям за ${title}`}
      onClick={onBack}
      className={cn("grid size-9 shrink-0 place-items-center rounded-xl", TEXT, HOVER)}
    >
      <ArrowLeft className="size-4" />
    </button>
    <h1 className={cn("min-w-[calc(100%-3rem)] flex-1 text-xl font-semibold tracking-tight sm:min-w-0 sm:truncate", TEXT)}>
      {isEditable ? "Заполнение" : "Просмотр"} · {title}
    </h1>
    <SheetStatusBadge status={status} />
    <div role="toolbar" aria-label="Выгрузка табеля" className="ui-toolbar flex items-center gap-2">
      <ToolButton label="Печать" icon={Printer} onClick={printSheet} />
      <Dropdown trigger={["click"]} placement="bottomRight" menu={EXPORT_MENU}>
        <span className="inline-flex">
          <ToolButton label="Скачать табель" icon={Download} />
        </span>
      </Dropdown>
    </div>
  </div>
);
