import { useMemo, useState } from "react";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  AssignmentResolutionModal,
  type IAssignmentPerson,
  type IAssignmentStatusOption,
  type TAssignmentTextMode,
} from "@shared/ui";
import { ExecutorSearchInput } from "./taskFormFields/ExecutorSearchInput";
import type { ExecutorUser, PriorityLevel } from "./TaskFormFields";

interface IProps {
  open: boolean;
  onClose: () => void;
  correspondenceId: string | number;
}

interface IMeUser {
  id?: number | string;
  full_name?: string;
  last_name?: string;
  first_name?: string;
  middle_name?: string | null;
  photo_url?: string | null;
  photo_path?: string | null;
  avatar?: string | null;
  photo?: string | null;
}

/** auth/me: пользователь бывает в `data.user`, в `data` и в корне ответа. */
interface IMeResponse extends IMeUser {
  data?: IMeUser & { user?: IMeUser };
}

const DEADLINE_TIME = "18:00:00";

const STATUS_OPTIONS: readonly IAssignmentStatusOption[] = [
  { value: "low", label: "Обычный" },
  { value: "medium", label: "Средний" },
  { value: "high", label: "Срочно" },
];

const RU_MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const formatTodayRu = (): string => {
  const now = new Date();
  return `${now.getDate()} ${RU_MONTHS[now.getMonth()]} ${now.getFullYear()}`;
};

/** Создание поручения из меню «Действие» на базе общей модалки резолюции. */
export const CreateAssignmentModal = ({ open, onClose, correspondenceId }: IProps) => {
  const [selectedExecutor, setSelectedExecutor] = useState<ExecutorUser | null>(null);
  const [textMode, setTextMode] = useState<TAssignmentTextMode>("personal");
  const [taskText, setTaskText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("medium");
  const [shouldCreateTask, setShouldCreateTask] = useState(true);

  const { data: meData } = useGetQuery<Record<string, unknown>, IMeResponse>({
    url: ApiRoutes.AUTH_ME,
    useToken: true,
    options: { staleTime: 5 * 60 * 1000 },
  });

  const leader = useMemo<IAssignmentPerson>(() => {
    const raw = meData?.data?.user ?? meData?.data ?? meData;
    const fullName =
      raw?.full_name ||
      [raw?.last_name, raw?.first_name, raw?.middle_name].filter(Boolean).join(" ") ||
      "Руководитель";
    return {
      id: raw?.id,
      fullName,
      photo: raw?.photo_url || raw?.photo_path || raw?.avatar || raw?.photo || null,
    };
  }, [meData]);

  const docId = String(correspondenceId || "");
  const assignmentsUrl = docId ? ApiRoutes.INTERNAL_ASSIGNMENTS.replace(":id", docId) : "";

  const resetForm = () => {
    setSelectedExecutor(null);
    setTextMode("personal");
    setTaskText("");
    setDeadline("");
    setPriority("medium");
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
      create_task: shouldCreateTask,
    });
  };

  const submitDisabled = submitting || !selectedExecutor || !taskText.trim();

  return (
    <AssignmentResolutionModal
      open={open}
      onClose={handleClose}
      leader={leader}
      executorSlot={
        <ExecutorSearchInput
          selectedExecutor={selectedExecutor}
          setSelectedExecutor={setSelectedExecutor}
          borderless
        />
      }
      textMode={textMode}
      onTextModeChange={setTextMode}
      text={taskText}
      onTextChange={setTaskText}
      status={priority}
      statusOptions={STATUS_OPTIONS}
      onStatusChange={(val) => setPriority(val as PriorityLevel)}
      deadline={deadline}
      onDeadlineChange={setDeadline}
      shouldCreateTask={shouldCreateTask}
      onShouldCreateTaskChange={setShouldCreateTask}
      createTaskExecutorName={selectedExecutor?.full_name}
      signature={{
        signer: leader,
        isSigned: true,
        dateText: formatTodayRu(),
      }}
      onSubmit={handleSubmit}
      submitDisabled={submitDisabled}
      submitting={submitting}
      submitLabel="Назначить"
    />
  );
};
