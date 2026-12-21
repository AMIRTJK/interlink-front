import * as React from "react";
import type {
  Attachment,
  Colleague,
  Priority,
  Task,
  TaskPayload,
  TaskStatus,
  TaskType,
} from "../../model/types";
import { toDateInput, toAssigneeIds } from "./createTaskViewModel";
import { buildProtocolPayloads } from "./protocolPayloads";
import { useProtocolAgendaState } from "./useProtocolAgendaState";
import { useProtocolSignersState } from "./useProtocolSignersState";

interface IUseCreateTaskStateProps {
  colleagues: Colleague[];
  onCreate: (payloads: TaskPayload[], files?: File[]) => Promise<void>;
  editTask?: Task | null;
  onUpdate?: (id: number, payload: TaskPayload, files?: File[]) => Promise<void>;
}

export function useCreateTaskState({
  colleagues,
  onCreate,
  editTask,
  onUpdate,
}: IUseCreateTaskStateProps) {
  const isEdit = Boolean(editTask);
  const [isSaving, setIsSaving] = React.useState(false);

  const [newFiles, setNewFiles] = React.useState<File[]>([]);
  const [attachments, setAttachments] = React.useState<Attachment[]>(
    editTask?.attachments ?? [],
  );

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [formTitle, setFormTitle] = React.useState(editTask?.title ?? "");
  const [formDescription, setFormDescription] = React.useState(
    editTask?.description ?? "",
  );
  const [formTags, setFormTags] = React.useState(
    editTask?.tags?.join(", ") ?? "",
  );
  const [formPriority, setFormPriority] = React.useState<Priority>(
    editTask?.priority ?? "medium",
  );
  const initialStatus: TaskStatus =
    editTask?.status === "overdue"
      ? "in_progress"
      : editTask?.status ?? "new";

  const [formStatus, setFormStatus] = React.useState<TaskStatus>(initialStatus);
  const [formDueDate, setFormDueDate] = React.useState(
    editTask ? toDateInput(editTask.dueDate) : new Date().toISOString().split("T")[0],
  );
  const [formProgress, setFormProgress] = React.useState<number>(
    editTask?.progress ?? 0,
  );
  const [formAssignees, setFormAssignees] = React.useState<string[]>(
    editTask
      ? editTask.assignees.map((a) => a.id).filter(Boolean)
      : [],
  );
  const [assigneeQuery, setAssigneeQuery] = React.useState("");
  const [assigneeOpen, setAssigneeOpen] = React.useState(false);
  const [titleError, setTitleError] = React.useState(false);
  const [taskType, setTaskType] = React.useState<TaskType>("personal");

  const signers = useProtocolSignersState();
  const agenda = useProtocolAgendaState();

  const handleCreateTask = async () => {
    if (!formTitle.trim()) {
      setTitleError(true);
      return;
    }
    if (isSaving) return;
    const safeStatus = formStatus === "overdue" ? "in_progress" : formStatus;
    const payload: TaskPayload = {
      title: formTitle.trim(),
      description: formDescription,
      priority: formPriority,
      status: safeStatus,
      due_date: formDueDate || null,
      tags: formTags.split(",").map((t) => t.trim()).filter((t) => t !== ""),
      progress: formProgress,
      assignees: toAssigneeIds(formAssignees),
    };
    setIsSaving(true);
    try {
      if (isEdit && editTask?.rawId != null && onUpdate) {
        await onUpdate(editTask.rawId, payload, newFiles);
      } else {
        await onCreate([payload], newFiles);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const toggleAssignee = (id: string) => {
    setFormAssignees((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
    setAssigneeQuery("");
  };

  const handleBatchCreate = async () => {
    if (isSaving) return;
    const filledRows = agenda.batchRows.filter((r) => r.title.trim() !== "");
    if (filledRows.length === 0) return;
    const payloads = buildProtocolPayloads(
      filledRows,
      agenda.subRowsMap,
      signers.batchGlobal,
    );
    setIsSaving(true);
    try {
      await onCreate(payloads);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isEdit,
    isSaving,
    newFiles,
    setNewFiles,
    attachments,
    setAttachments,
    fileInputRef,
    formTitle,
    setFormTitle,
    formDescription,
    setFormDescription,
    formTags,
    setFormTags,
    formPriority,
    setFormPriority,
    formStatus,
    setFormStatus,
    formDueDate,
    setFormDueDate,
    formProgress,
    setFormProgress,
    formAssignees,
    assigneeQuery,
    setAssigneeQuery,
    assigneeOpen,
    setAssigneeOpen,
    titleError,
    setTitleError,
    taskType,
    setTaskType,
    ...signers,
    ...agenda,
    handleCreateTask,
    toggleAssignee,
    handleBatchCreate,
  };
}
