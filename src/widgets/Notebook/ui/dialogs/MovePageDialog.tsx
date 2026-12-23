import { useId, useState } from "react";
import { Modal, Select } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { getSections, NO_SECTION } from "../../lib/pages";
import type { ILibrary, INotePage } from "../../model";
import { DIALOG_TEXTS } from "./model";

interface IProps {
  page: INotePage;
  library: ILibrary;
  onMove: (sectionId: string | null) => Promise<boolean>;
  onClose: () => void;
}

export const MovePageDialog = ({ page, library, onMove, onClose }: IProps) => {
  const selectId = useId();
  const currentId =
    library.sections.find(({ id }) => id === page.sectionId)?.id ?? NO_SECTION.id;
  const [target, setTarget] = useState(currentId);
  const [isMoving, setIsMoving] = useState(false);

  const options = library.notebooks.map((notebook) => ({
    label: notebook.title,
    options: getSections(library, notebook).map(({ id, title }) => ({ value: id, label: title })),
  }));

  const handleMove = async () => {
    setIsMoving(true);
    const isDone = await onMove(target === NO_SECTION.id ? null : target);
    setIsMoving(false);
    if (isDone) onClose();
  };

  return (
    <Modal
      open
      centered
      width={420}
      title={DIALOG_TEXTS.movePage}
      okText={DIALOG_TEXTS.move}
      cancelText={COMMON_TEXTS.cancel}
      okButtonProps={{ disabled: target === currentId, loading: isMoving }}
      onOk={() => void handleMove()}
      onCancel={onClose}
    >
      <div className="flex flex-col gap-1.5 py-3">
        <label htmlFor={selectId} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {DIALOG_TEXTS.targetSection}
        </label>
        <Select id={selectId} size="large" value={target} onChange={setTarget} options={options} />
      </div>
    </Modal>
  );
};
