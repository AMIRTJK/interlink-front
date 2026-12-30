import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@shared/lib";
import { formatDay } from "../../../EmployeePage/documentModel";
import { type IDocumentItem, NO_NUMBER } from "../../model";
import { getDocumentPath } from "../../paths";
import { getDistinctTypeName, toCategoryId } from "../lib";
import { CATEGORY_ICONS, FORMAT_LABELS, STRETCHED_LINK_CLASS } from "../model";
import { DocumentActions } from "./DocumentActions";
import { DocumentMarks } from "./DocumentMarks";

export interface IDocumentViewProps {
  item: IDocumentItem;
  isNew: boolean;
  /** Состояние перехода: по нему страница документа вернёт сюда же. */
  linkState: unknown;
  onRemove: (item: IDocumentItem) => void;
}

/** Документ строкой списка. */
export const DocumentRow = ({ item, isNew, linkState, onRemove }: IDocumentViewProps) => {
  const Icon = CATEGORY_ICONS[toCategoryId(item.categoryId)];
  const facts = [
    getDistinctTypeName(item),
    item.number ? `№ ${item.number}` : NO_NUMBER,
    formatDay(item.issuedAt),
    item.expiresAt && `действует до ${formatDay(item.expiresAt)}`,
    FORMAT_LABELS[item.format],
  ].filter(Boolean);

  return (
    <li
      data-category={item.categoryId}
      className={cn(
        "hr-doc-tone relative flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-th-accent-500/5 sm:gap-4 sm:px-5",
        isNew && "hr-doc-new",
      )}
    >
      <span className="hr-doc-icon grid size-10 shrink-0 place-items-center rounded-xl">
        <Icon size={19} strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 wrap-anywhere text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Link
            to={getDocumentPath(item.employeeId, item.key)}
            state={linkState}
            className={cn(STRETCHED_LINK_CLASS, "after:rounded-2xl")}
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-0.5 wrap-anywhere text-xs leading-5 text-slate-500 dark:text-slate-400">
          {facts.join(" · ")}
        </p>
        <DocumentMarks item={item} className="mt-1.5" />
      </div>
      <DocumentActions item={item} onRemove={onRemove} />
      <ChevronRight
        size={16}
        className="hidden shrink-0 text-slate-500 sm:block dark:text-slate-400"
        aria-hidden
      />
    </li>
  );
};
