import { useNavigate } from "react-router-dom";
import { EmptyState } from "@shared/ui";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { useRegistryLink } from "../useRegistryLink";

interface IProps {
  title: string;
  description: string;
  /** Не передан — повторять нечего, остаётся вернуться в реестр. */
  onRetry?: () => void;
}

/** Вместо приказа: что случилось и как вернуться в реестр. */
export const OrderMessage = ({ title, description, onRetry }: IProps) => {
  const navigate = useNavigate();
  const { back } = useRegistryLink();
  const handleBack = () => navigate(back.to);

  return (
    <div className="flex flex-col items-center pb-6">
      <EmptyState
        title={title}
        description={description}
        actionText={onRetry ? "Повторить" : "Все приказы"}
        onAction={onRetry ?? handleBack}
      />
      {onRetry && (
        <button type="button" onClick={handleBack} className={SECONDARY_BUTTON_CLASS}>
          Все приказы
        </button>
      )}
    </div>
  );
};
