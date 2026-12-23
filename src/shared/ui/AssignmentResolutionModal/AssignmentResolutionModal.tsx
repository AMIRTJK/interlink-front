import { useState } from "react";
import { Modal } from "antd";
import { ClipboardList, Loader2 } from "lucide-react";
import { cn, getInitials } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config/texts";
import { Avatar } from "../Avatar";
import { If } from "../If";
import {
  CARD_CLS,
  LABEL_CLS,
  DEFAULT_ASSIGNMENT_TEMPLATES,
  type IAssignmentResolutionModalProps,
  type TAssignmentTextMode,
} from "./model";
import { AssignmentTextCard } from "./AssignmentTextCard";
import { AssignmentStatusDeadline } from "./AssignmentStatusDeadline";
import { AssignmentSignatureCard } from "./AssignmentSignatureCard";

const INITIALS_OPTIONS = { singleWordLetters: 2 } as const;

export const AssignmentResolutionModal = ({
  open,
  onClose,
  leader,
  emblemSrc = "/icons/gerbTJ.webp",
  executor,
  executorSlot,
  textMode: controlledMode,
  onTextModeChange,
  templates = DEFAULT_ASSIGNMENT_TEMPLATES,
  text,
  onTextChange,
  status,
  statusOptions = [],
  onStatusChange,
  deadline,
  onDeadlineChange,
  shouldCreateTask,
  onShouldCreateTaskChange,
  createTaskExecutorName,
  signature,
  onSubmit,
  submitDisabled = false,
  submitting = false,
  submitLabel = "Назначить",
  readOnly = false,
}: IAssignmentResolutionModalProps) => {
  const [internalMode, setInternalMode] = useState<TAssignmentTextMode>("personal");
  const activeMode = controlledMode ?? internalMode;

  const handleModeChange = (mode: TAssignmentTextMode) => {
    setInternalMode(mode);
    onTextModeChange?.(mode);
  };

  const leaderInitials = leader.initials || getInitials(leader.fullName, INITIALS_OPTIONS);
  const executorInitials = executor
    ? executor.initials || getInitials(executor.fullName, INITIALS_OPTIONS)
    : "";
  const signerInitials = signature
    ? signature.signer.initials || getInitials(signature.signer.fullName, INITIALS_OPTIONS)
    : "";

  const activeStatusLabel =
    statusOptions.find((opt) => opt.value === status)?.label ?? status;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={500}
      destroyOnHidden
      styles={{ container: { padding: "16px 20px" }, body: { padding: 0 } }}
    >
      <div className="flex flex-col text-left gap-2">
        {/* Шапка: Герб + Руководитель */}
        <div className="flex flex-col items-center pb-2 border-b border-slate-200/80 dark:border-th-high">
          <img
            src={emblemSrc}
            alt="Герб Республики Таджикистан"
            className="w-10 h-10 object-contain mb-1 select-none"
          />
          <span className="text-[10px] font-bold uppercase tracking-wider text-th-accent-700 dark:text-th-accent-400 mb-1.5">
            Руководитель
          </span>
          <div className="flex items-center gap-3.5">
            <Avatar
              colleague={{
                id: leader.id,
                name: leader.fullName,
                photo: leader.photo,
                initials: leaderInitials,
              }}
              className="w-14 h-14 text-base"
              allowPreview={true}
            />
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {leader.fullName}
            </span>
          </div>
        </div>

        {/* Исполнитель */}
        <div className={CARD_CLS}>
          <span className={LABEL_CLS}>Исполнитель</span>
          <If is={Boolean(executorSlot)}>
            {executorSlot}
          </If>
          <If is={!executorSlot && Boolean(executor)}>
            <div className="flex items-center gap-2.5">
              <Avatar
                colleague={{
                  id: executor?.id,
                  name: executor?.fullName,
                  photo: executor?.photo,
                  initials: executorInitials,
                }}
                className="w-7 h-7 text-[10px]"
                allowPreview={true}
              />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {executor?.fullName}
              </span>
            </div>
          </If>
        </div>

        {/* Поручение */}
        <AssignmentTextCard
          activeMode={activeMode}
          onModeChange={handleModeChange}
          readOnly={readOnly}
          templates={templates}
          text={text}
          onTextChange={onTextChange}
        />

        {/* Статус и Срок */}
        <AssignmentStatusDeadline
          readOnly={readOnly}
          status={status}
          statusOptions={statusOptions}
          activeStatusLabel={activeStatusLabel}
          onStatusChange={onStatusChange}
          deadline={deadline}
          onDeadlineChange={onDeadlineChange}
        />

        {/* Создать задачу для исполнителя */}
        <If is={!readOnly && typeof onShouldCreateTaskChange === "function"}>
          <label className="ui-glass-soft flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-th-high bg-slate-50/70 dark:bg-th-raised/60 px-3 py-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(shouldCreateTask)}
              onChange={(e) => onShouldCreateTaskChange?.(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-th-accent-600 cursor-pointer"
            />
            <span className="flex flex-col">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Создать задачу для исполнителя
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {shouldCreateTask
                  ? `Поручение придёт ${createTaskExecutorName ? `пользователю ${createTaskExecutorName}` : "исполнителю"} как задача в модуль «Задачи».`
                  : "Задача в модуле «Задачи» создана не будет — только поручение по письму."}
              </span>
            </span>
          </label>
        </If>

        {/* Электронная цифровая подпись */}
        <If is={Boolean(signature)}>
          <AssignmentSignatureCard signature={signature} signerInitials={signerInitials} />
        </If>

        {/* Кнопки действий */}
        <If is={!readOnly && Boolean(onSubmit)}>
          <div className="pt-2 border-t border-slate-200/80 dark:border-th-high flex items-center gap-2">
            <button
              type="button"
              onClick={onSubmit}
              disabled={submitDisabled || submitting}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex-1",
                submitDisabled || submitting
                  ? "bg-th-accent-300 dark:bg-th-accent-900/40 text-white/80 cursor-not-allowed"
                  : "bg-th-accent-600 text-white hover:bg-th-accent-700 active:scale-[0.99] cursor-pointer",
              )}
            >
              <If is={submitting}>
                <Loader2 size={14} className="animate-spin" />
              </If>
              <If is={!submitting}>
                <ClipboardList size={14} />
              </If>
              <span>{submitting ? "Назначение..." : submitLabel}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-th-high hover:bg-slate-50 dark:hover:bg-th-high/50 transition-colors cursor-pointer"
            >
              {COMMON_TEXTS.cancel}
            </button>
          </div>
        </If>
      </div>
    </Modal>
  );
};
