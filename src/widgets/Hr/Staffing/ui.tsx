import { lazy, Suspense } from 'react';
import { useIsDarkMode } from '@shared/lib';
import { useStaffing } from './useStaffing';
import { StructureWorkspace } from './ui/structure/StructureWorkspace';

const AssignEmployeeModal = lazy(() =>
  import('./ui/modals').then((m) => ({ default: m.AssignEmployeeModal })),
);

export interface IStaffingWidgetProps {
  dark?: boolean;
}

export const StaffingWidget = ({ dark: darkProp }: IStaffingWidgetProps) => {
  const isDarkMode = useIsDarkMode();
  const dark = darkProp ?? isDarkMode;
  const { state, methods } = useStaffing();
  const { assignTarget } = state;

  return (
    <div>
      <StructureWorkspace state={state} methods={methods} />
      {assignTarget && (
        <Suspense fallback={null}>
          <AssignEmployeeModal
            employees={state.employees}
            assignedIds={state.currentAssignedIds}
            positionName={assignTarget.posName}
            slots={state.currentAssignSlots}
            isBusy={state.isAssignBusy}
            onClose={() => state.setAssignTarget(null)}
            onAssign={(emp) =>
              methods.handleAssignEmployee(assignTarget.orgId, assignTarget.deptId, assignTarget.posId, emp)
            }
            onUnassign={(empId) =>
              methods.handleUnassignEmployee(assignTarget.orgId, assignTarget.deptId, assignTarget.posId, empId)
            }
            dark={dark}
          />
        </Suspense>
      )}
    </div>
  );
};
