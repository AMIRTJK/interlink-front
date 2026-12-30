import { HrHeader, TimesheetWidget } from "@widgets/Hr";

export const HrTimesheetPage: React.FC = () => {
  return (
    <div className="pb-16">
      <HrHeader title="Табель" />
      <TimesheetWidget />
    </div>
  );
};
