import { useParams } from "react-router-dom";
import { EmployeePageWidget } from "@widgets/Hr";

export const HrEmployeePage: React.FC = () => {
  const { id } = useParams();
  // key: переход к другому сотруднику начинает страницу заново, с первой вкладки.
  return <EmployeePageWidget key={id} employeeId={Number(id)} />;
};
