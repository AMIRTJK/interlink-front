import { Modal } from "antd";
import type { Task } from "@features/tasks";
import { UpcomingEventsList } from "./UpcomingEventsList";
import type { IUpcomingGroup } from "./upcomingEvents";

interface IProps {
  open: boolean;
  onClose: () => void;
  groups: IUpcomingGroup[];
  total: number;
  onEventClick: (task: Task) => void;
}

export const UpcomingEventsModal = ({ open, onClose, groups, total, onEventClick }: IProps) => (
  <Modal
    open={open}
    onCancel={onClose}
    footer={null}
    centered
    width={460}
    destroyOnHidden
    title={`Предстоящие события · ${total}`}
  >
    <div className="flex flex-col gap-3 max-h-[65vh] overflow-y-auto pr-1 pt-2">
      <UpcomingEventsList
        groups={groups}
        onEventClick={(task) => {
          onClose();
          onEventClick(task);
        }}
      />
    </div>
  </Modal>
);
