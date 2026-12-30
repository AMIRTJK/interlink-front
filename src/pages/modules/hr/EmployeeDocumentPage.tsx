import { useParams } from "react-router-dom";
import { DocumentView } from "@widgets/Hr";

export const HrEmployeeDocumentPage: React.FC = () => {
  const { employeeId, documentKey = "" } = useParams();
  // key: соседний документ открывается заново, без текста и истории отмен предыдущего.
  return (
    <DocumentView key={documentKey} employeeId={Number(employeeId)} documentKey={documentKey} />
  );
};
