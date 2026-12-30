import { HrHeader, StaffingWidget } from "@widgets/Hr";

export const HrStaffingPage: React.FC = () => {
  return (
    <div className="flex flex-col pb-16">
      <HrHeader title="Штатное расписание" />
      <StaffingWidget />
    </div>
  );
};
