import { useState } from "react";
import { Modal } from "antd";
import { ClipboardList, Loader2 } from "lucide-react";
import { cn, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { If } from "@shared/ui";
import { CreateTaskToggle } from "./CreateTaskToggle";
import { TaskFormFields, type PriorityLevel, type ExecutorUser } from "./TaskFormFields";

interface IProps {
  open: boolean;
  onClose: () => void;
  correspondenceId: string | number;
}

const DEADLINE_TIME = "18:00:00";

/** Создание поручения из меню «Действие». Панель у редактора только показывает список. */
export const CreateAssignmentModal = ({ open, onClose, correspondenceId }: IProps) => {
  const [selectedExecutor, setSelectedExecutor] = useState<ExecutorUser | null>(null);
  const [taskText, setTaskText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("medium");
  const [note, setNote] = useState("");
  // Сейчас бэкенд создаёт задачу всегда — по умолчанию сохраняем это поведение.
  const [shouldCreateTask, setShouldCreateTask] = useState(true);

  const docId = String(correspondenceId || "");
  const assignmentsUrl = docId ? ApiRoutes.INTERNAL_ASSIGNMENTS.replace(":id", docId) : "";

  const resetForm = () => {
    setSelectedExecutor(null);
    setTaskText("");
    setDeadline("");
    setPriority("medium");
    setNote("");
    setShouldCreateTask(true);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const { mutate: createAssignment, isPending: submitting } = useMutationQuery({
    url: assignmentsUrl,
    method: "POST",
    messages: {
      success: "Поручение создано",
      error: "Не удалось создать поручение",
      invalidate: [assignmentsUrl],
    },
    queryOptions: {
      onSuccess: handleClose,
    },
  });

  const handleSubmit = () => {
    if (!selectedExecutor || !taskText.trim() || !docId) return;
    createAssignment({
      executor_user_id: selectedExecutor.id,
      text: taskText.trim(),
      due_at: deadline ? `${deadline} ${DEADLINE_TIME}` : "",
      priority,
      note: note.trim() || undefined,
      create_task: shouldCreateTask,
    });
  };

  const submitDisabled = submitting || !selectedExecutor || !taskText.trim();

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={440}
      destroyOnHidden
      title="Новое поручение"
    >
      <div className="flex flex-col">
        <TaskFormFields
          selectedExecutor={selectedExecutor}
          setSelectedExecutor={setSelectedExecutor}
          taskText={taskText}
          setTaskText={setTaskText}
          deadline={deadline}
          setDeadline={setDeadline}
          priority={priority}
          setPriority={setPriority}
          note={note}
          setNote={setNote}
        />

        <CreateTaskToggle
          checked={shouldCreateTask}
          onChange={setShouldCreateTask}
          executorName={selectedExecutor?.full_name}
        />

        <div className="px-5 pt-4 border-t border-slate-100 dark:border-th-high/50 flex items-center gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitDisabled}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex-1 justify-center",
              submitDisabled
                ? "bg-th-accent-300 text-white cursor-not-allowed"
                : "bg-th-accent-600 text-white hover:bg-th-accent-700 active:scale-95 cursor-pointer",
            )}
          >
            <If is={submitting}>
              <Loader2 size={14} className="animate-spin" />
            </If>
            <If is={!submitting}>
              <ClipboardList size={14} />
            </If>
            <span>{submitting ? "Назначение..." : "Назначить"}</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-th-high hover:bg-slate-50 dark:hover:bg-th-high/50 transition-colors cursor-pointer"
          >
            Отмена
          </button>
        </div>
      </div>
    </Modal>
  );
};
