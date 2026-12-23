import { HrHeader, EmployeesWidget } from "@widgets/Hr";

export const HrEmployeesPage: React.FC = () => {
  return (
    <div>
      <HrHeader title="Сотрудники" />
      <EmployeesWidget />
    </div>
  );
};
