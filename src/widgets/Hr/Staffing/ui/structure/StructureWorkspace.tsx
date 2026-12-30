import { lazy, Suspense, useState } from "react";
import { Plus } from "lucide-react";
import { cn, pickUrlOption } from "@shared/lib";
import type { TStaffing } from "../../useStaffing";
import { BlockLoading } from "./BlockLoading";
import { buildUnits } from "./buildUnits";
import { flattenUnits, getVisibleRows, matchUnits, openMatchedBranches, toggleId } from "./lib";
import { UNIT_KINDS, type TUnitKind } from "./model";
import { UnitPanel } from "./panel/UnitPanel";
import { StructurePlaceholder } from "./StructurePlaceholder";
import { StatPills } from "./toolbar/StatPills";
import { StructureToolbar } from "./toolbar/StructureToolbar";
import { useUnitActions } from "./useUnitActions";
import { CardsView } from "./views/CardsView";
import { LevelsView } from "./views/LevelsView";
import { StructureList } from "./views/StructureList";
import "./style.css";

const OrgChart = lazy(() => import("./chart/OrgChart").then((m) => ({ default: m.OrgChart })));
const CreateDialog = lazy(() =>
  import("./form/CreateDialog").then((m) => ({ default: m.CreateDialog })),
);
const PositionDialog = lazy(() =>
  import("./form/PositionDialog").then((m) => ({ default: m.PositionDialog })),
);

const KIND_OPTIONS: readonly (TUnitKind | "")[] = ["", ...UNIT_KINDS];

interface IProps {
  state: TStaffing["state"];
  methods: TStaffing["methods"];
}

export const StructureWorkspace = ({ state, methods }: IProps) => {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [expandedStaff, setExpandedStaff] = useState<ReadonlySet<string>>(new Set());

  const photos = new Map(state.employees.map((person) => [person.id, person.avatarPhoto]));
  const roots = buildUnits(state.organizations, state.emptyDepartments, photos);
  const all = flattenUnits(roots);
  const actions = useUnitActions({ state, methods, units: all });
  const { openCreate } = actions;

  const { viewMode, dialog } = state;
  const kind = pickUrlOption(state.kind, KIND_OPTIONS, "");
  const match = matchUnits(all, state.deferredSearch, kind);
  const shownCollapsed = openMatchedBranches(collapsed, all, match);
  const selected = all.find((unit) => unit.id === state.selectedId);
  // Новый отдел появляется в структуре после её обновления — окно должности ждёт его.
  const isDialogReady =
    dialog?.mode === "create"
      ? !dialog.parentId || all.some((unit) => unit.id === dialog.parentId)
      : all.some((unit) => unit.id === dialog?.unitId);

  const viewProps = {
    matches: match?.matches ?? null,
    selectedId: state.selectedId,
    onSelect: (id: string) => state.selectUnit(id === state.selectedId ? "" : id),
    onAddChild: openCreate,
  };
  const staffProps = {
    expandedStaff,
    onToggleStaff: (id: string) => setExpandedStaff((current) => toggleId(current, id)),
  };
  // Новый элемент должен быть виден, даже если ветка была свёрнута.
  const expandBranch = (id: string | null) =>
    setCollapsed((current) => new Set([...current].filter((item) => item !== id)));
  const handleToggle = (id: string) => setCollapsed((current) => toggleId(current, id));

  const renderView = () => {
    if (viewMode === "chart") {
      return (
        <Suspense fallback={<BlockLoading />}>
          <OrgChart
            {...viewProps}
            {...staffProps}
            roots={roots}
            collapsed={shownCollapsed}
            onToggle={handleToggle}
            onCollapse={(ids) => setCollapsed(new Set(ids))}
          />
        </Suspense>
      );
    }
    const rows = getVisibleRows(roots, shownCollapsed, match?.visible ?? null);
    if (viewMode === "cards") return <CardsView {...viewProps} {...staffProps} rows={rows} />;
    if (viewMode === "levels") return <LevelsView {...viewProps} {...staffProps} rows={rows} />;
    return (
      <StructureList {...viewProps} rows={rows} collapsed={shownCollapsed} onToggle={handleToggle} />
    );
  };

  const renderContent = () => {
    if (state.isLoading) return <BlockLoading />;
    if (state.isError) {
      return (
        <StructurePlaceholder
          title="Не удалось загрузить структуру"
          description="Проверьте соединение и повторите попытку."
          action="Повторить"
          onAction={() => state.refetch()}
        />
      );
    }
    if (roots.length === 0) {
      return (
        <StructurePlaceholder
          title="Структура пока пуста"
          description="Начните с организации, затем добавьте руководителя и подразделения."
          action="Добавить организацию"
          actionIcon={<Plus className="size-4" />}
          onAction={() => openCreate()}
        />
      );
    }
    return (
      <div
        className={cn(
          "mt-5 grid gap-5",
          selected && "lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start",
        )}
      >
        <div className="min-w-0">{renderView()}</div>
        {selected && (
          <UnitPanel
            key={selected.id}
            unit={selected}
            units={all}
            people={state.employees}
            isSaving={state.isSaving}
            positionsCount={actions.countPositions(selected)}
            onClose={() => state.selectUnit("")}
            onSave={actions.saveUnit}
            onAddChild={openCreate}
            onMove={actions.moveUnit}
            onDelete={actions.deleteUnit}
            onAddPosition={(unit) =>
              state.setDialog({ mode: "newPosition", unitId: unit.id, orgId: unit.org?.id })
            }
            onAssign={(unit, position) =>
              unit.org &&
              unit.dept &&
              state.setAssignTarget({
                orgId: unit.org.id,
                deptId: unit.dept.id,
                posId: position.id,
                posName: position.name,
                assignedIds: position.assignedEmployees.map((person) => person.id),
                slots: position.slots,
              })
            }
            onEditPosition={(unit, position) =>
              state.setDialog({ mode: "position", unitId: unit.id, position })
            }
            onDeletePosition={(unit, position) =>
              unit.org &&
              unit.dept &&
              methods.handleDeletePosition(unit.org.id, unit.dept.id, position.id)
            }
          />
        )}
      </div>
    );
  };

  return (
    <div>
      <h2 className="sr-only">Штатное расписание</h2>
      <StructureToolbar
        units={all}
        organization={state.organization}
        viewMode={viewMode}
        search={state.search}
        kind={kind}
        onViewModeChange={state.setViewMode}
        onSearchChange={state.setSearch}
        onKindChange={state.setKind}
        onAdd={() => openCreate(selected ?? roots[0])}
      />
      <StatPills roots={roots} all={all} />
      {match && (
        <p role="status" className="mt-3 text-center text-xs text-zinc-500 dark:text-slate-400">
          {match.matches.size > 0
            ? `Найдено: ${match.matches.size}`
            : "Ничего не найдено. Измените поиск или фильтр."}
        </p>
      )}
      {renderContent()}
      {dialog && isDialogReady && (
        <Suspense fallback={null}>
          {dialog.mode === "create" ? (
            <CreateDialog
              key={`${dialog.kind}-${dialog.parentId}`}
              kind={dialog.kind}
              parentId={dialog.parentId}
              units={all}
              people={state.employees}
              isSaving={state.isSaving}
              onClose={() => state.setDialog(null)}
              onSubmit={(draft) => {
                expandBranch(draft.parentId);
                actions.submitCreate(draft);
              }}
            />
          ) : (
            <PositionDialog
              key={`${dialog.mode}-${dialog.unitId}`}
              dialog={dialog}
              units={all}
              isSaving={state.isSaving}
              onClose={() => state.setDialog(null)}
              onSubmit={(draft) => {
                expandBranch(draft.parentId);
                actions.submitDialog(draft);
              }}
            />
          )}
        </Suspense>
      )}
    </div>
  );
};
