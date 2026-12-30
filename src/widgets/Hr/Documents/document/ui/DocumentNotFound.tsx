import { useNavigate } from "react-router-dom";
import { AppRoutes } from "@shared/config";
import { EmptyState } from "@shared/ui";
import { useFolderLink } from "../useFolderLink";

interface IProps {
  /** `null` — сотрудник в адресе указан неверно, вести можно только в реестр. */
  employeeId: number | null;
}

export const DocumentNotFound = ({ employeeId }: IProps) => {
  const navigate = useNavigate();
  const folderLink = useFolderLink(employeeId ?? 0);

  const handleBack = () => {
    if (employeeId === null) navigate(AppRoutes.HR_DOCUMENTS);
    else navigate(folderLink.to, { state: folderLink.state });
  };

  return (
    <EmptyState
      title="Документ не найден"
      description="Возможно, его удалили, создали в другом браузере или ссылка неверна."
      actionText={employeeId === null ? "Все документы" : "В личное дело"}
      onAction={handleBack}
    />
  );
};
