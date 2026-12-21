import * as React from "react";
import { Pen, Plus, CheckCircle2 } from "lucide-react";
import { cn } from "@shared/lib";
import type { Colleague } from "../../../../model/types";
import { signTimestamp } from "../../../../lib/helpers";
import { SignatureSelectedItem } from "./SignatureSelectedItem";
import { SignatureSearchInput } from "./SignatureSearchInput";

interface IProps {
  title: string;
  label: string;
  emptyPlaceholder: string;
  addMorePlaceholder: string;
  addMoreLabel: string;
  signaturePlaceholder: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  selected: Colleague[];
  options: Colleague[];
  signed: string | null;
  onSignedChange: (val: string | null) => void;
  isView: boolean;
  isAdding: boolean;
  onAddingChange: (adding: boolean) => void;
  query: string;
  onQueryChange: (val: string) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SignatureCard({
  title,
  label,
  emptyPlaceholder,
  addMorePlaceholder,
  addMoreLabel,
  signaturePlaceholder,
  containerRef,
  selected,
  options,
  signed,
  onSignedChange,
  isView,
  isAdding,
  onAddingChange,
  query,
  onQueryChange,
  isOpen,
  onOpenChange,
  onAdd,
  onRemove,
}: IProps) {
  return (
    <div
      className={cn(
        "bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none ui-glass ui-glass--flat dark:bg-th-base/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 rounded-[2.5rem] p-7 shadow-[0_20px_60px_-10px_rgb(var(--th-accent-rgb)/0.16)] dark:shadow-none space-y-5 relative",
        isOpen ? "z-30" : "z-10",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#10b981] flex items-center justify-center text-white shadow-md shadow-emerald-200 shrink-0">
            <Pen size={18} />
          </div>
          <h3 className="text-lg font-black text-[#1e2548] dark:text-slate-100 tracking-tight">
            {title}
          </h3>
        </div>
        {signed ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 font-extrabold text-[9px] uppercase tracking-wider dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50">
            <CheckCircle2 size={12} /> Подписано
          </span>
        ) : selected.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-600 font-extrabold text-[9px] uppercase tracking-wider dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50">
            Ожидает подписи
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-th-raised border border-slate-200 dark:border-white/10 text-slate-400 font-extrabold text-[9px] uppercase tracking-wider">
            Не выбран
          </span>
        )}
      </div>

      <div ref={containerRef} className="flex flex-col gap-3">
        <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] block">
          {label} {selected.length > 0 && `(${selected.length})`}
        </label>

        {selected.map((col) => (
          <SignatureSelectedItem
            key={col.id}
            colleague={col}
            isView={isView}
            onRemove={onRemove}
          />
        ))}

        {!isView && (
          isAdding || selected.length === 0 ? (
            <SignatureSearchInput
              autoFocus={isAdding}
              query={query}
              onQueryChange={onQueryChange}
              isOpen={isOpen}
              onOpenChange={onOpenChange}
              options={options}
              placeholder={
                selected.length === 0 ? emptyPlaceholder : addMorePlaceholder
              }
              onAdd={onAdd}
            />
          ) : (
            <button
              type="button"
              onClick={() => onAddingChange(true)}
              className="w-full bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 border border-dashed border-th-accent-600/30 hover:border-th-accent-600 rounded-2xl p-3.5 text-center text-xs font-bold text-th-accent-600 shadow-2xs cursor-pointer hover:bg-white flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus size={14} />
              <span>{addMoreLabel}</span>
            </button>
          )
        )}

        {signed ? (
          <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl text-center space-y-1 dark:bg-emerald-900/35 dark:border-emerald-800/50">
            <p className="text-xs font-bold text-emerald-700">
              Подпись подтверждена
            </p>
            <p className="text-[10px] text-slate-400">{signed}</p>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl p-5 text-center text-xs font-bold text-[#9aa2c8] uppercase tracking-wider shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
            {signaturePlaceholder}
          </div>
        )}

        {!isView && selected.length > 0 && !signed && (
          <button
            type="button"
            onClick={() => onSignedChange(signTimestamp())}
            className="px-5 py-2.5 bg-[#10b981] hover:bg-[#059669] text-white font-extrabold rounded-xl text-xs shadow-md shadow-emerald-200/60 transition-all cursor-pointer flex items-center gap-2"
          >
            <Pen size={13} />
            <span>Подписать ЭЦП</span>
          </button>
        )}
      </div>
    </div>
  );
}
