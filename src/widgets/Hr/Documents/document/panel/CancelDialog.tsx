import { useId, useState } from "react";
import { Ban } from "lucide-react";
import { cn } from "@shared/lib";
import { FIELD_CLASS, LABEL_CLASS } from "../../../Settings/common";
import { CANCEL_REASON_MAX } from "../../model";
import { ActionDialog } from "../ui/ActionDialog";

interface IProps {
  isBusy: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

export const CancelDialog = ({ isBusy, onConfirm, onClose }: IProps) => {
  const id = useId();
  const [reason, setReason] = useState("");
  const text = reason.trim();
  return (
    <ActionDialog
      title="Аннулирование документа"
      text="Аннулированный документ нельзя вернуть в работу — при необходимости создайте новый."
      confirmText="Аннулировать"
      icon={Ban}
      isDanger
      isBusy={isBusy}
      isDisabled={!text}
      onConfirm={() => onConfirm(text)}
      onClose={onClose}
    >
      <label htmlFor={id} className={LABEL_CLASS}>
        Причина аннулирования
      </label>
      <textarea
        id={id}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={CANCEL_REASON_MAX}
        rows={4}
        required
        className={cn(FIELD_CLASS, "mt-1 resize-y py-2")}
      />
    </ActionDialog>
  );
};
