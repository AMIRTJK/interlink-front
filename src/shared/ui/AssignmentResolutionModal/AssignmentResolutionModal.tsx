import { useState } from "react";
import { DatePicker, Modal, Popover } from "antd";
import dayjs from "dayjs";
import { Check, ClipboardList, Loader2 } from "lucide-react";
import { cn } from "@shared/lib";
import { Avatar } from "../Avatar";
import { If } from "../If";
import {
  DEFAULT_ASSIGNMENT_TEMPLATES,
  getPersonInitials,
  type IAssignmentResolutionModalProps,
  type TAssignmentTextMode,
} from "./model";

const CARD_CLS =
  "rounded-xl border border-slate-200/80 dark:border-th-high bg-white dark:bg-th-base/60 px-3 py-2";
const LABEL_CLS =
  "text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 block";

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

  const leaderInitials = leader.initials || getPersonInitials(leader.fullName);
  const executorInitials = executor
    ? executor.initials || getPersonInitials(executor.fullName)
    : "";
  const signerInitials = signature
    ? signature.signer.initials || getPersonInitials(signature.signer.fullName)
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
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-th-accent-400 mb-1.5">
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
        <div className={CARD_CLS}>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Поручение
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "personal", label: "Личные" },
                  { id: "template", label: "Шаблон" },
                ] as const
              ).map((tab) => {
                const isActive = activeMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleModeChange(tab.id)}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer outline-none! focus:outline-none!",
                      isActive
                        ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-th-accent-900/35 dark:border-th-accent-600/50 dark:text-th-accent-300"
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-slate-200",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[74px]">
            <If is={readOnly}>
              <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap line-clamp-3">
                {text || "—"}
              </p>
            </If>
            <If is={!readOnly && activeMode === "template" && templates.length > 0}>
              <div className="grid grid-cols-2 gap-1.5 h-full content-start">
                {templates.slice(0, 4).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    title={tpl}
                    onClick={() => onTextChange?.(tpl)}
                    className={cn(
                      "h-[34px] text-left text-[11px] px-2.5 rounded-lg border transition-colors cursor-pointer truncate outline-none!",
                      text === tpl
                        ? "bg-th-accent-50 border-th-accent-300 text-th-accent-700 dark:bg-th-accent-900/35 dark:border-th-accent-600/60 dark:text-th-accent-300"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high dark:hover:border-th-higher",
                    )}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </If>
            <If is={!readOnly && (activeMode === "personal" || templates.length === 0)}>
              <textarea
                value={text}
                onChange={(e) => onTextChange?.(e.target.value)}
                placeholder="Введите текст поручения..."
                className="w-full h-full bg-transparent border-0 p-0 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none resize-none leading-snug"
              />
            </If>
          </div>
        </div>

        {/* Статус и Срок */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          <div className={cn(CARD_CLS, "sm:col-span-3")}>
            <span className={LABEL_CLS}>Статус</span>
            <If is={readOnly || statusOptions.length === 0}>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {activeStatusLabel || "—"}
              </p>
            </If>
            <If is={!readOnly && statusOptions.length > 0}>
              <div className="flex items-center gap-1.5">
                {statusOptions.map((opt) => {
                  const isActive = status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onStatusChange?.(opt.value)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap",
                        isActive
                          ? "bg-th-accent-600 border-th-accent-600 text-white shadow-sm"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </If>
          </div>

          <div className={cn(CARD_CLS, "sm:col-span-2")}>
            <span className={LABEL_CLS}>Срок</span>
            <If is={readOnly}>
              <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                {deadline ? dayjs(deadline).format("DD.MM.YYYY") : "—"}
              </p>
            </If>
            <If is={!readOnly}>
              <DatePicker
                value={deadline ? dayjs(deadline) : null}
                onChange={(d) => onDeadlineChange?.(d ? d.format("YYYY-MM-DD") : "")}
                format="DD.MM.YYYY"
                placeholder="Выберите дату"
                variant="borderless"
                className="w-full! p-0! [&_.ant-picker-input>input]:text-red-600! dark:[&_.ant-picker-input>input]:text-red-400! [&_.ant-picker-input>input]:font-medium! [&_.ant-picker-input>input]:text-sm!"
              />
            </If>
          </div>
        </div>

        {/* Создать задачу для исполнителя */}
        <If is={!readOnly && typeof onShouldCreateTaskChange === "function"}>
          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-th-high bg-slate-50/70 dark:bg-th-raised/60 px-3 py-2 cursor-pointer select-none">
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
          <div className={CARD_CLS}>
            <span className={LABEL_CLS}>Электронная цифровая подпись</span>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar
                  colleague={{
                    id: signature?.signer.id,
                    name: signature?.signer.fullName,
                    photo: signature?.signer.photo,
                    initials: signerInitials,
                  }}
                  className="w-8 h-8 text-xs"
                  allowPreview={true}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {signature?.signer.fullName}
                    </span>
                    <If is={signature?.isSigned !== false}>
                      <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </If>
                  </div>
                  <If is={Boolean(signature?.dateText)}>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {signature?.dateText}
                    </p>
                  </If>
                </div>
              </div>
              {signature?.onDetailsClick ? (
                <button
                  type="button"
                  onClick={signature.onDetailsClick}
                  className="px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0 cursor-pointer outline-none!"
                >
                  Детали
                </button>
              ) : (
                <Popover
                  trigger="click"
                  placement="topRight"
                  content={
                    <div className="text-xs space-y-1 max-w-[240px]">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {signature?.signer.fullName}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Статус ЭЦП: {signature?.isSigned !== false ? "Подтверждена" : "Не подписана"}
                      </p>
                      <If is={Boolean(signature?.dateText)}>
                        <p className="text-slate-500 dark:text-slate-400">
                          Дата: {signature?.dateText}
                        </p>
                      </If>
                    </div>
                  }
                >
                  <button
                    type="button"
                    className="px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0 cursor-pointer outline-none!"
                  >
                    Детали
                  </button>
                </Popover>
              )}
            </div>
          </div>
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
              Отмена
            </button>
          </div>
        </If>
      </div>
    </Modal>
  );
};
