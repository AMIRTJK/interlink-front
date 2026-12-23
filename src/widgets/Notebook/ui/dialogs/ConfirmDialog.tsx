import { useState } from "react";
import { Modal } from "antd";
import { COMMON_TEXTS } from "@shared/config";

interface IProps {
  heading: string;
  hint: string;
  onConfirm: () => Promise<boolean>;
  onClose: () => void;
}

/** Подтверждение удаления: пункт меню закрывается сразу, и всплывашке не за что держаться. */
export const ConfirmDialog = ({ heading, hint, onConfirm, onClose }: IProps) => {
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async () => {
    setIsBusy(true);
    const isDone = await onConfirm();
    setIsBusy(false);
    if (isDone) onClose();
  };

  return (
    <Modal
      open
      centered
      width={420}
      title={heading}
      okText={COMMON_TEXTS.delete}
      cancelText={COMMON_TEXTS.cancel}
      okButtonProps={{ danger: true, loading: isBusy }}
      onOk={() => void handleConfirm()}
      onCancel={onClose}
    >
      <p className="m-0 py-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{hint}</p>
    </Modal>
  );
};
