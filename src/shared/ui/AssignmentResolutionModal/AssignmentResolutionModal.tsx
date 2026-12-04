import { useState } from "react";
import { DatePicker, Modal } from "antd";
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
  "rounded-xl border border-slate-200/80 dark:border-th-high bg-white dark:bg-th-base/60 px-3.5 py-2.5";
const LABEL_CLS =
  "text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block";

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
  const [showSignDetails, setShowSignDetails] = useState(false);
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
      styles={{ body: { paddingTop: 4 } }}
    >
      <div className="flex flex-col text-left max-h-[82vh]">
        {/* Шапка: Герб + Руководитель (не скроллится, чтобы скроллбар не залезал под крестик) */}
        <div className="flex flex-col items-center pt-1 pb-3 border-b border-slate-200/80 dark:border-th-high shrink-0">
          <img
            src={emblemSrc}
            alt="Герб Республики Таджикистан"
            className="w-12 h-12 object-contain rounded-lg mb-1.5 select-none"
          />
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-th-accent-400 mb-2">
            Руководитель
          </span>
          <div className="flex items-center gap-3">
            <Avatar
              colleague={{
                id: leader.id,
                name: leader.fullName,
                photo: leader.photo,
                initials: leaderInitials,
              }}
              className="w-11 h-11 text-sm"
              allowPreview={true}
            />
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {leader.fullName}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 overflow-y-auto pt-3 pr-1 flex-1 min-h-0">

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
                  className="w-8 h-8 text-xs"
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
            <span className={LABEL_CLS}>Поручение</span>
            <div className="flex items-center gap-1.5 mb-2">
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
                      "px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer",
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

            <If is={!readOnly && activeMode === "template" && templates.length > 0}>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => onTextChange?.(tpl)}
                    className={cn(
                      "text-left text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer",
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

            <If is={readOnly}>
              <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {text || "—"}
              </p>
            </If>
            <If is={!readOnly}>
              <textarea
                value={text}
                onChange={(e) => onTextChange?.(e.target.value)}
                placeholder="Введите текст поручения..."
                rows={2}
                className="w-full bg-transparent border-0 p-0 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none resize-none leading-relaxed"
              />
            </If>
          </div>

          {/* Статус и Срок */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className={CARD_CLS}>
              <span className={LABEL_CLS}>Статус</span>
              <If is={readOnly || statusOptions.length === 0}>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {activeStatusLabel || "—"}
                </p>
              </If>
              <If is={!readOnly && statusOptions.length > 0}>
                <div className="flex flex-wrap gap-1.5">
                  {statusOptions.map((opt) => {
                    const isActive = status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onStatusChange?.(opt.value)}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer",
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

            <div className={CARD_CLS}>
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
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-th-high bg-slate-50/70 dark:bg-th-raised/60 px-3.5 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(shouldCreateTask)}
                onChange={(e) => onShouldCreateTaskChange?.(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-th-accent-600 cursor-pointer"
              />
              <span className="flex flex-col gap-0.5">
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
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar
                    colleague={{
                      id: signature?.signer.id,
                      name: signature?.signer.fullName,
                      photo: signature?.signer.photo,
                      initials: signerInitials,
                    }}
                    className="w-9 h-9 text-xs"
                    allowPreview={true}
                  />
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {signature?.signer.fullName}
                  </span>
                  <If is={signature?.isSigned !== false}>
                    <Check size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  </If>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (signature?.onDetailsClick) {
                      signature.onDetailsClick();
                    } else {
                      setShowSignDetails((v) => !v);
                    }
                  }}
                  className="px-3.5 py-1 rounded-full text-xs font-medium border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0 cursor-pointer"
                >
                  Детали
                </button>
              </div>
              <If is={Boolean(signature?.dateText)}>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                  {signature?.dateText}
                </p>
              </If>
              <If is={showSignDetails}>
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-th-high text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                  <p>Подписант: {signature?.signer.fullName}</p>
                  <p>Статус ЭЦП: {signature?.isSigned !== false ? "Подтверждена" : "Не подписана"}</p>
                  <If is={Boolean(signature?.dateText)}>
                    <p>Дата: {signature?.dateText}</p>
                  </If>
                </div>
              </If>
            </div>
          </If>
        </div>

        {/* Кнопки действий (всегда видны внизу) */}
        <If is={!readOnly && Boolean(onSubmit)}>
          <div className="pt-3 mt-2.5 border-t border-slate-200/80 dark:border-th-high flex items-center gap-2.5 shrink-0">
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
