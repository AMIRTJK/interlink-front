import React, { lazy, Suspense, useRef, useState } from 'react';
import { ListView } from './ui/views/ListView';
import { EmptyStateIllustration } from './ui/EmptyStateIllustration';
import { If } from '@shared/ui/If';
import { toast, useIsDarkMode, validateFile } from '@shared/lib';
import { useStaffing } from './useStaffing';
import { StaffingHeaderCard } from './ui/staffingWidget/StaffingHeaderCard';
import { StaffingTopControls } from './ui/staffingWidget/StaffingTopControls';
import { StaffingGridView } from './ui/staffingWidget/StaffingGridView';
import { DepartmentsWithoutPositions } from './ui/staffingWidget/DepartmentsWithoutPositions';
import { StaffingPdfViewerModal } from './ui/staffingWidget/StaffingPdfViewerModal';

const OrgTreeChart = lazy(() =>
  import('./ui/views/OrgTreeChart').then((m) => ({ default: m.OrgTreeChart })),
);
const BubbleView = lazy(() =>
  import('./ui/views/BubbleView').then((m) => ({ default: m.BubbleView })),
);
const StaffingModals = lazy(() =>
  import('./ui/staffingWidget/StaffingModals').then((m) => ({ default: m.StaffingModals })),
);

const STRUCTURE_LOADING = (
  <div className="py-20 text-center text-slate-400">Загрузка структуры...</div>
);

const MAX_STAFFING_PDF_MB = 20;

const STAFFING_PDF_VALIDATION = {
  maxMb: MAX_STAFFING_PDF_MB,
  ext: ['pdf'],
  mime: ['application/pdf'],
} as const;

export interface IStaffingWidgetProps {
  dark?: boolean;
}

export const StaffingWidget = ({ dark: darkProp }: IStaffingWidgetProps) => {
  const isDarkMode = useIsDarkMode();
  const dark = darkProp ?? isDarkMode;
  const { state, methods } = useStaffing();

  const [pdfFile, setPdfFile] = useState<{ name: string; url: string; size: string } | null>(null);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateFile(file, STAFFING_PDF_VALIDATION);
    if (!check.ok) {
      toast.error(check.error);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const sizeKb = file.size / 1024;
      setPdfFile({
        name: file.name,
        url: ev.target?.result as string,
        size: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} МБ` : `${Math.round(sizeKb)} КБ`,
      });
    };
    reader.readAsDataURL(file);
  };

  const addDeptOrg = state.organizations.find((o) => o.id === state.addDeptOrgId) ?? null;
  const addPosDept = state.addPositionTarget
    ? state.organizations.find((o) => o.id === state.addPositionTarget?.orgId)?.departments.find((d) => d.id === state.addPositionTarget?.deptId) ??
      state.emptyDepartments.find((d) => d.id === state.addPositionTarget?.deptId) ??
      null
    : null;

  const isAnyModalOpen =
    state.addOrgOpen ||
    !!addDeptOrg ||
    !!addPosDept ||
    !!state.assignTarget ||
    !!state.editOrgTarget ||
    !!state.editDeptTarget;
  // После первого открытия не размонтируем: окна доигрывают анимацию закрытия.
  const [wereModalsOpened, setWereModalsOpened] = useState(false);
  if (isAnyModalOpen && !wereModalsOpened) setWereModalsOpened(true);

  const headerCardBg = dark ? 'ui-glass bg-th-raised/80 border-th-high/60' : 'ui-glass bg-white border-gray-100';
  const titleText = dark ? 'text-gray-100' : 'text-gray-900';
  const subText = dark ? 'text-gray-400' : 'text-gray-500';
  const pdfBg = dark ? 'border-emerald-800/40 bg-emerald-900/20 text-emerald-400' : 'border-emerald-200 text-emerald-700';
  const pdfUploadBtn = dark ? 'border-th-high text-gray-400 hover:border-th-higher hover:bg-th-high' : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:bg-gray-50';

  return (
    <div className="space-y-4 animate-in fade-in duration-300 h-full overflow-hidden">
      <StaffingHeaderCard
        dark={dark}
        headerCardBg={headerCardBg}
        titleText={titleText}
        subText={subText}
        pdfBg={pdfBg}
        pdfUploadBtn={pdfUploadBtn}
        pdfFile={pdfFile}
        pdfInputRef={pdfInputRef}
        onPdfChange={handlePdfChange}
        onOpenPdfViewer={() => setPdfViewerOpen(true)}
        onClearPdf={() => {
          setPdfFile(null);
          if (pdfInputRef.current) pdfInputRef.current.value = '';
        }}
        organizations={state.organizations}
        allTotals={state.allTotals}
      />

      <StaffingTopControls
        dark={dark}
        search={state.search}
        onSearchChange={state.setSearch}
        viewMode={state.viewMode}
        onViewModeChange={state.setViewMode}
        orgCount={state.organizations.length}
        totalPositions={state.allTotals.totalPositions}
        onAddOrg={() => state.setAddOrgOpen(true)}
      />

      <If is={state.isLoading}>{STRUCTURE_LOADING}</If>

      <If is={!state.isLoading && state.filteredOrgs.length === 0}>
        <EmptyStateIllustration
          onAddOrg={() => state.setAddOrgOpen(true)}
          dark={dark}
          hasSearch={state.search.trim().length > 0}
          search={state.search}
        />
      </If>
      
      <If is={!state.isLoading && state.filteredOrgs.length > 0}>
        <div>
          <If is={state.viewMode === 'list'}>
            <ListView
              organizations={state.filteredOrgs}
              employees={state.employees}
              dark={dark}
              onAddDept={state.setAddDeptOrgId}
              // Ручек для правки и удаления нет: кнопки отключены через Unavailable.
              onDeleteOrg={() => {}}
              onEditOrg={state.setEditOrgTarget}
              onAddPosition={(orgId, deptId) => state.setAddPositionTarget({orgId, deptId})}
              onDeleteDept={methods.handleDeleteDept}
              onDeletePosition={() => {}}
              onUpdatePosition={() => {}}
              onOpenAssign={state.setAssignTarget}
              onUnassignEmployee={methods.handleUnassignEmployee}
              onEditDept={(orgId, dept) => state.setEditDeptTarget({orgId, dept})}
            />
          </If>

          <If is={state.viewMode === 'grid'}>
            <StaffingGridView
              filteredOrgs={state.filteredOrgs}
              dark={dark}
              onAddDept={state.setAddDeptOrgId}
              onEditOrg={state.setEditOrgTarget}
            />
          </If>

          <If is={state.viewMode === 'tree'}>
            <Suspense fallback={STRUCTURE_LOADING}>
              <OrgTreeChart
                organizations={state.filteredOrgs}
                employees={state.employees}
                dark={dark}
                onAddOrg={() => state.setAddOrgOpen(true)}
                onAddDept={state.setAddDeptOrgId}
              />
            </Suspense>
          </If>
          <If is={state.viewMode === 'bubble'}>
            <Suspense fallback={STRUCTURE_LOADING}>
              <BubbleView
                organizations={state.filteredOrgs}
                employees={state.employees}
                dark={dark}
                onAddOrg={() => state.setAddOrgOpen(true)}
              />
            </Suspense>
          </If>
        </div>
      </If>

      <If is={!state.isLoading && state.emptyDepartments.length > 0}>
        <DepartmentsWithoutPositions
          departments={state.emptyDepartments}
          organizations={state.organizations}
          onAddPosition={(orgId, deptId) => state.setAddPositionTarget({ orgId, deptId })}
          onEditDept={(dept) => state.setEditDeptTarget({ orgId: null, dept })}
          onDeleteDept={methods.handleDeleteDept}
        />
      </If>

      <StaffingPdfViewerModal
        pdfViewerOpen={pdfViewerOpen}
        pdfFile={pdfFile}
        onClose={() => setPdfViewerOpen(false)}
        dark={dark}
      />

      <If is={wereModalsOpened}>
        <Suspense fallback={null}>
          <StaffingModals
            state={state}
            methods={methods}
            addDeptOrg={addDeptOrg}
            addPosDept={addPosDept}
            dark={dark}
          />
        </Suspense>
      </If>
    </div>
  );
};
