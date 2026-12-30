import { useParams } from "react-router-dom";
import { EmployeeFolder } from "@widgets/Hr";

export const HrEmployeeDocumentsPage: React.FC = () => {
  const { employeeId } = useParams();
  return <EmployeeFolder key={employeeId} employeeId={Number(employeeId)} />;
};
