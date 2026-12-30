import { useState, type FormEvent } from "react";
import { Button } from "antd";
import { ArrowLeft, ArrowRight, Plus, Trash2, TriangleAlert, X } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import { Tooltip } from "@shared/ui";
import type { IEmployee, IStaffingPosition } from "../../../model";
import {
  getUnitDraft,
  getUnitError,
  isDraftChanged,
  type IUnitDraft,
  type TUnitError,
} from "../form/model";
import { FormTheme } from "../../../../Form";
import { UnitFields } from "../form/UnitFields";
import { getOverstaffText } from "../lib";
import type { IUnit } from "../model";
import { UnitKindLabel } from "../UnitKindLabel";
import { DeleteUnitDialog } from "./DeleteUnitDialog";
import { PanelPositions } from "./PanelPositions";
import { PanelStaff } from "./PanelStaff";

interface IProps {
  unit: IUnit;
  units: IUnit[];
  people: IEmployee[];
  isSaving: boolean;
  positionsCount: number;
  onClose: () => void;
  onSave: (unit: IUnit, draft: IUnitDraft) => void;
  onAddChild: (unit: IUnit) => void;
  onMove: (unit: IUnit, step: -1 | 1) => void;
  onDelete: (unit: IUnit) => Promise<unknown>;
  onAddPosition: (unit: IUnit) => void;
  onAssign: (unit: IUnit, position: IStaffingPosition) => void;
  onEditPosition: (unit: IUnit, position: IStaffingPosition) => void;
  onDeletePosition: (unit: IUnit, position: IStaffingPosition) => void;
}

export const UnitPanel = ({ unit, units, people, isSaving, onClose, ...props }: IProps) => {
  const original = getUnitDraft(unit);
  const [draft, setDraft] = useState(original);
  const [error, setError] = useState<TUnitError | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const siblings = units.filter((item) => item.parentId === unit.parentId && !item.dept === !unit.dept);
  const overstaffText = getOverstaffText(unit);
  const isDirty = isDraftChanged(original, draft);

  const handleChange = (patch: Partial<IUnitDraft>) => {
    setError(null);
    setDraft((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const message = getUnitError(unit, draft);
    setError(message);
    if (message) return;
    const saved = {
      ...draft,
      name: draft.name.trim(),
      code: draft.code.trim(),
      shortName: draft.shortName.trim(),
    };
    setDraft(saved);
    props.onSave(unit, saved);
  };

  return (
    <aside
      aria-label={`Карточка: ${unit.name}`}
      className="ui-glass flex min-w-0 flex-col rounded-3xl border border-zinc-200 bg-white/40 shadow-xs dark:border-th-high/50 dark:bg-th-raised/90 lg:max-h-[calc(100dvh-16rem)] lg:min-h-[460px]"
    >
      <header className="flex items-start justify-between gap-3 border-b border-zinc-200 p-5 dark:border-th-high/50">
        <div className="min-w-0">
          <UnitKindLabel kind={unit.kind} />
          <h2 className="mt-1.5 break-words text-lg font-semibold leading-snug text-zinc-800 dark:text-slate-100">
            {unit.name}
          </h2>
        </div>
        <Tooltip title="Закрыть">
          <button
            type="button"
            aria-label="Закрыть карточку"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-zinc-700 hover:bg-th-accent-500/10 dark:text-slate-300"
          >
            <X className="size-4" />
          </button>
        </Tooltip>
      </header>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 [scrollbar-width:thin]">
        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Сотрудников", value: unit.staff },
            { label: "Штатных ед.", value: unit.planned },
            { label: "Подчинённых", value: unit.descendants },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-2xl border border-zinc-200 bg-zinc-500/5 px-2 py-3 dark:border-th-high/50"
            >
              <dd className="text-xl font-semibold tabular-nums text-th-accent-600 dark:text-th-accent-400">
                {value}
              </dd>
              <dt className="mt-1 text-[11px] text-zinc-500 dark:text-slate-400">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="-mt-2 text-[11px] leading-4 text-zinc-500 dark:text-slate-400">
          Цифры — по всей ветке, вместе с подчинёнными подразделениями.
        </p>
        {overstaffText && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300"
          >
            <TriangleAlert className="size-4 shrink-0" />
            {overstaffText}
          </p>
        )}

        <FormTheme>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <UnitFields
              unit={unit}
              units={units}
              people={people}
              draft={draft}
              error={error}
              onChange={handleChange}
            />
            <Button type="primary" htmlType="submit" disabled={!isDirty} loading={isSaving}>
              {COMMON_TEXTS.save}
            </Button>
          </form>
        </FormTheme>

        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-2">
          <Button
            className="min-w-0"
            icon={<Plus className="size-4" />}
            onClick={() => props.onAddChild(unit)}
          >
            Подчинённое
          </Button>
          <Tooltip title="Переместить левее">
            <Button
              aria-label="Переместить левее"
              disabled={isSaving || siblings[0]?.id === unit.id}
              icon={<ArrowLeft className="size-4" />}
              onClick={() => props.onMove(unit, -1)}
            />
          </Tooltip>
          <Tooltip title="Переместить правее">
            <Button
              aria-label="Переместить правее"
              disabled={isSaving || siblings.at(-1)?.id === unit.id}
              icon={<ArrowRight className="size-4" />}
              onClick={() => props.onMove(unit, 1)}
            />
          </Tooltip>
          <Tooltip title="Удалить из структуры">
            <Button
              className="text-red-500! hover:text-red-600!"
              aria-label="Удалить из структуры"
              icon={<Trash2 className="size-4" />}
              onClick={() => setIsDeleteOpen(true)}
            />
          </Tooltip>
        </div>

        {isDeleteOpen && (
          <DeleteUnitDialog
            unit={unit}
            positionsCount={props.positionsCount}
            onClose={() => setIsDeleteOpen(false)}
            onDelete={() => props.onDelete(unit)}
          />
        )}

        {unit.dept && (
          <>
            <PanelPositions
              positions={unit.dept.positions}
              onAdd={() => props.onAddPosition(unit)}
              onAssign={(position) => props.onAssign(unit, position)}
              onEdit={(position) => props.onEditPosition(unit, position)}
              onDelete={(position) => props.onDeletePosition(unit, position)}
            />
            <PanelStaff people={unit.people} />
          </>
        )}
      </div>
    </aside>
  );
};
