import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@shared/lib";
import type {
  Attachment,
  Colleague,
  Priority,
  Task,
  TaskStatus,
} from "../../model/types";
import { TaskAttachmentsDropzone } from "./TaskAttachmentsDropzone";
import { PersonalMetaFields } from "./personal/PersonalMetaFields";
import { PersonalTagsField } from "./personal/PersonalTagsField";
import { PersonalAssigneesField } from "./personal/PersonalAssigneesField";

interface IProps {
  formTitle: string;
  onFormTitleChange: (val: string) => void;
  titleError: boolean;
  onClearTitleError: () => void;
  formDescription: string;
  onFormDescriptionChange: (val: string) => void;
  formTags: string;
  onFormTagsChange: (val: string) => void;
  attachments: Attachment[];
  onRemoveAttachment: (id: string) => void;
  newFiles: File[];
  onRemoveNewFile: (index: number) => void;
  onAddNewFiles: (files: File[]) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  editTask?: Task | null;
  onDownloadAttachment?: (
    taskId: number,
    attachmentId: number,
    fileName: string,
  ) => Promise<void> | void;
  onDeleteAttachment?: (
    taskId: number,
    attachmentId: number,
  ) => Promise<void> | void;
  formPriority: Priority;
  onFormPriorityChange: (val: Priority) => void;
  formStatus: TaskStatus;
  onFormStatusChange: (val: TaskStatus) => void;
  formDueDate: string;
  onFormDueDateChange: (val: string) => void;
  formProgress: number;
  onFormProgressChange: (val: number) => void;
  formAssignees: string[];
  onToggleAssignee: (id: string) => void;
  assigneeQuery: string;
  onAssigneeQueryChange: (val: string) => void;
  assigneeOpen: boolean;
  onAssigneeOpenChange: (open: boolean) => void;
  colleagues: Colleague[];
  onSave?: () => void;
  isSaving?: boolean;
}

export function PersonalTaskForm({
  formTitle,
  onFormTitleChange,
  titleError,
  onClearTitleError,
  formDescription,
  onFormDescriptionChange,
  formTags,
  onFormTagsChange,
  attachments,
  onRemoveAttachment,
  newFiles,
  onRemoveNewFile,
  onAddNewFiles,
  fileInputRef,
  editTask,
  onDownloadAttachment,
  onDeleteAttachment,
  formPriority,
  onFormPriorityChange,
  formStatus,
  onFormStatusChange,
  formDueDate,
  onFormDueDateChange,
  formAssignees,
  onToggleAssignee,
  assigneeQuery,
  onAssigneeQueryChange,
  assigneeOpen,
  onAssigneeOpenChange,
  colleagues,
  onSave,
  isSaving,
}: IProps) {

  return (
    <motion.div
      key="personal-form"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="flex flex-col gap-6 pb-28"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left container */}
        <div className="lg:col-span-2 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none ui-glass ui-glass--flat dark:bg-th-base/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 rounded-[2.5rem] p-7 shadow-[0_20px_60px_-10px_rgb(var(--th-accent-rgb)/0.16)] dark:shadow-none space-y-5">
          {/* TASK TITLE */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
              НАЗВАНИЕ ЗАДАЧИ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => {
                onFormTitleChange(e.target.value);
                if (e.target.value.trim()) onClearTitleError();
              }}
              className={cn(
                "w-full px-5 py-3.5 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none transition-colors text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] focus:bg-white dark:focus:bg-th-raised focus:border-th-accent-600/40 focus:ring-2 focus:ring-th-accent-600/15 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]",
                titleError
                  ? "border-red-400 dark:border-red-500/70 ring-1 ring-red-400 dark:ring-red-500/70 focus:border-red-400 focus:ring-red-400/30"
                  : "",
              )}
              placeholder="Напр: Оптимизация процесса деплоя"
            />
            {titleError && (
              <p className="text-[10px] font-bold text-red-500">
                Название обязательно
              </p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
              ОПИСАНИЕ
            </label>
            <textarea
              value={formDescription}
              onChange={(e) => onFormDescriptionChange(e.target.value)}
              className="w-full h-36 px-5 py-3.5 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none transition-colors text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] resize-none focus:bg-white dark:focus:bg-th-raised focus:border-th-accent-600/40 focus:ring-2 focus:ring-th-accent-600/15 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
              placeholder="Подробно опишите задачу..."
            />
          </div>

          {/* ATTACHMENTS DROPZONE */}
          <TaskAttachmentsDropzone
            attachments={attachments}
            onRemoveAttachment={onRemoveAttachment}
            newFiles={newFiles}
            onRemoveNewFile={onRemoveNewFile}
            onAddNewFiles={onAddNewFiles}
            fileInputRef={fileInputRef}
            editTask={editTask}
            onDownloadAttachment={onDownloadAttachment}
            onDeleteAttachment={onDeleteAttachment}
          />
        </div>

        {/* Right container */}
        <div className="lg:col-span-1 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none ui-glass ui-glass--flat dark:bg-th-base/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 rounded-[2.5rem] p-7 shadow-[0_20px_60px_-10px_rgb(var(--th-accent-rgb)/0.16)] dark:shadow-none space-y-4">
          <PersonalMetaFields
            formPriority={formPriority}
            onFormPriorityChange={onFormPriorityChange}
            formStatus={formStatus}
            onFormStatusChange={onFormStatusChange}
            formDueDate={formDueDate}
            onFormDueDateChange={onFormDueDateChange}
          />

          <PersonalTagsField
            formTags={formTags}
            onFormTagsChange={onFormTagsChange}
          />

          <PersonalAssigneesField
            formAssignees={formAssignees}
            onToggleAssignee={onToggleAssignee}
            assigneeQuery={assigneeQuery}
            onAssigneeQueryChange={onAssigneeQueryChange}
            assigneeOpen={assigneeOpen}
            onAssigneeOpenChange={onAssigneeOpenChange}
            colleagues={colleagues}
          />
        </div>
      </div>

      {/* Bottom Action Button matching screenshot */}
      <div className="flex items-center justify-start pt-1">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="px-7 py-3 bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs shadow-[0_8px_25px_rgba(16,185,129,0.35)] dark:shadow-none transition-all cursor-pointer active:scale-95"
        >
          {isSaving ? "Сохранение..." : "Сохранить"}
        </button>
      </div>
    </motion.div>
  );
}
