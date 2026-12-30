import { BookOpen, Copy } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { copyText, NoBackendNote } from "../../common";
import { copyLogin, type IEmployee } from "../../Employees/model";
import { buildInfoSections, type IInfoField } from "../infoFields";

const TILE_CLASS = "flex min-w-0 gap-3 rounded-2xl p-4";
const TILE_PLAIN_CLASS = "bg-slate-500/5 dark:bg-th-high/40";
const ICON_CLASS =
  "grid size-9 shrink-0 place-items-center rounded-full bg-white text-th-accent-600 shadow-sm dark:bg-th-high dark:text-th-accent-300";
const TITLE_CLASS =
  "mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400";
const SECTION_CLASS =
  "border-b border-zinc-200 pb-5 last:border-b-0 last:pb-0 dark:border-th-high/60";

const InfoField = ({ field }: { field: IInfoField }) => {
  const { label, icon: Icon, value, isMissingInApi, copyLabel, isLogin, isAccent } = field;
  return (
    <div
      className={cn(
        TILE_CLASS,
        "items-center",
        isAccent ? "bg-th-accent-50 dark:bg-th-accent-900/35" : TILE_PLAIN_CLASS,
      )}
    >
      <span className={ICON_CLASS}>
        <Icon size={15} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
          {isMissingInApi && <NoBackendNote isCompact className="normal-case tracking-normal" />}
        </dt>
        <dd
          className={cn(
            "mt-0.5 flex items-center gap-1.5 text-sm font-semibold",
            isAccent
              ? "text-th-accent-700 dark:text-th-accent-300"
              : "text-slate-800 dark:text-slate-100",
          )}
        >
          <span className="min-w-0 break-words">{value || "—"}</span>
          {copyLabel && value && (
            <Tooltip title={copyLabel}>
              <button
                type="button"
                onClick={() => (isLogin ? copyLogin(value) : copyText(value))}
                aria-label={copyLabel}
                className="-my-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-slate-500 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-th-accent-400"
              >
                <Copy size={13} />
              </button>
            </Tooltip>
          )}
        </dd>
      </div>
    </div>
  );
};

export const InfoTab = ({ employee }: { employee: IEmployee }) => {
  const { bio } = employee.raw;
  return (
    <div className="space-y-5">
      {bio && (
        <section className={SECTION_CLASS}>
          <h2 className={TITLE_CLASS}>Биография</h2>
          <div className={cn(TILE_CLASS, TILE_PLAIN_CLASS)}>
            <span className={ICON_CLASS}>
              <BookOpen size={15} aria-hidden />
            </span>
            <p className="min-w-0 whitespace-pre-line break-words pt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {bio}
            </p>
          </div>
        </section>
      )}
      {buildInfoSections(employee).map(({ title, fields }) => (
        <section key={title} className={SECTION_CLASS}>
          <h2 className={TITLE_CLASS}>{title}</h2>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <InfoField key={field.label} field={field} />
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
};
