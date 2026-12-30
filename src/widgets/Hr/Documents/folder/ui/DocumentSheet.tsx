import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@shared/lib";
import { formatDay } from "../../../EmployeePage/documentModel";
import { NO_NUMBER } from "../../model";
import { getDocumentPath } from "../../paths";
import { getActionLabel, getDistinctTypeName, toCategoryId } from "../lib";
import { CATEGORY_ICONS, FORMAT_LABELS, STRETCHED_LINK_CLASS } from "../model";
import { DocumentActions } from "./DocumentActions";
import { DocumentMarks } from "./DocumentMarks";
import type { IDocumentViewProps } from "./DocumentRow";

const LINE_WIDTHS = ["w-full", "w-4/5", "w-1/2"];

/** Документ в виде листа с загнутым уголком. */
export const DocumentSheet = ({ item, isNew, linkState, onRemove }: IDocumentViewProps) => {
  const Icon = CATEGORY_ICONS[toCategoryId(item.categoryId)];
  const facts = [
    { label: "Номер", value: item.number || NO_NUMBER },
    { label: "Вид", value: getDistinctTypeName(item) },
    { label: "Дата", value: formatDay(item.issuedAt) },
    { label: "Срок", value: item.expiresAt ? `до ${formatDay(item.expiresAt)}` : "" },
  ].filter(({ value }) => value);

  return (
    <li
      data-category={item.categoryId}
      className={cn("hr-doc-tone hr-doc-sheet", isNew && "hr-doc-new")}
    >
      <article className="hr-doc-sheet__body">
        <div className="hr-doc-sheet__shape" aria-hidden>
          <span className="hr-doc-sheet__paper" />
          <span className="hr-doc-sheet__fold" />
        </div>

        <div className="flex items-center gap-3 pr-10">
          <span className="hr-doc-icon grid size-10 shrink-0 place-items-center rounded-xl">
            <Icon size={20} strokeWidth={1.75} aria-hidden />
          </span>
          <span className="truncate text-[11px] font-semibold uppercase tracking-widest text-(--doc-tone)">
            {FORMAT_LABELS[item.format]}
          </span>
        </div>

        <h3 className="mt-4 line-clamp-2 wrap-anywhere text-[15px] font-semibold leading-snug text-slate-800 dark:text-slate-100">
          <Link
            to={getDocumentPath(item.employeeId, item.key)}
            state={linkState}
            className={cn(STRETCHED_LINK_CLASS, "after:rounded-[20px]")}
          >
            {item.title}
          </Link>
        </h3>

        <dl className="mt-3 space-y-1.5 text-xs">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex min-w-0 gap-3">
              <dt className="w-10 shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className="min-w-0 truncate font-medium text-slate-700 dark:text-slate-200">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="my-4 space-y-1.5" aria-hidden>
          {LINE_WIDTHS.map((width) => (
            <div key={width} className={cn("hr-doc-sheet__line", width)} />
          ))}
        </div>

        <DocumentMarks item={item} className="mb-4" />

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-500/15 pt-3">
          <span className="inline-flex min-w-0 items-center gap-1 text-xs font-semibold text-(--doc-tone)">
            <span className="truncate">{getActionLabel(item)}</span>
            <ArrowUpRight size={14} className="shrink-0" aria-hidden />
          </span>
          <DocumentActions item={item} onRemove={onRemove} />
        </div>
      </article>
    </li>
  );
};
