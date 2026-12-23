import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paperclip, X, Eye, Download, FileText, AlertCircle } from "lucide-react";
import { cn } from "@shared/lib";
import { If, Tooltip } from "@shared/ui";
import type { AttachedFile } from "@entities/correspondence";
import { useAutoPositionDrawer } from "../lib/useAutoPositionDrawer";
import { PANEL_TAB_TOP, PANEL_DRAWER_TOP_IN_TOOLBAR } from "../lib/constants";

interface IProps {
  isOpen: boolean;
  hideTab?: boolean;
  openLeft?: boolean;
  onOpen: () => void;
  onClose: () => void;
  attachments: AttachedFile[];
  onPreview: (file: AttachedFile) => void;
  onDownload: (file: AttachedFile) => void;
  onUpload?: () => void;
  onRemove?: (file: AttachedFile) => void;
  isReadOnly?: boolean;
}

export const AttachmentsPanel: React.FC<IProps> = ({
  isOpen,
  hideTab,
  openLeft = true,
  onOpen,
  onClose,
  attachments,
  onPreview,
  onDownload,
  onUpload,
  onRemove,
  isReadOnly,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  useAutoPositionDrawer({ isOpen, drawerRef });

  return (
    <>
      <If is={!hideTab}>
        <div className="absolute z-20 left-0 -translate-x-full top-[370px]">
          <motion.button
            onClick={isOpen ? onClose : onOpen}
            className={cn(
              "border border-slate-200 border-r-0 rounded-l-xl shadow-md px-2 py-3 h-[160px] cursor-pointer flex flex-col items-center gap-1.5 select-none transition-all duration-200 dark:border-th-high",
              isOpen
                ? "bg-slate-50 dark:bg-th-base"
                : "bg-white hover:bg-slate-50 dark:bg-th-raised dark:hover:bg-th-high",
            )}
            aria-label="Вложения"
          >
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-th-accent-500" />
            <span
              className="text-slate-600 dark:text-slate-300"
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
              }}
            >
              Вложения
            </span>
            <If is={attachments.length > 0}>
              <span className="bg-th-accent-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0">
                {attachments.length}
              </span>
            </If>
          </motion.button>
        </div>
      </If>

      <AnimatePresence>
        {isOpen && (
          <div
            ref={drawerRef}
            className="absolute z-[500]"
            style={{
              top: hideTab ? PANEL_DRAWER_TOP_IN_TOOLBAR : PANEL_TAB_TOP.third,
              ...(openLeft
                ? { right: "calc(100% + 12px)" }
                : { left: "calc(100% + 12px)" }),
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="ui-glass-overlay w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col dark:bg-th-raised dark:border-th-high"
              style={{
                maxHeight: "var(--icc-panel-max-h, 70vh)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  Вложения
                </span>
                <span className="bg-slate-100 text-slate-600 text-xs rounded-full px-2 py-0.5 ml-2 font-medium dark:bg-th-high dark:text-slate-300">
                  {attachments.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 cursor-pointer dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель вложений"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 dark:border-th-high dark:bg-th-base/50">
              <span className="text-xs text-slate-500 font-medium dark:text-slate-400">
                Файлы документа
              </span>
              <If is={!isReadOnly && !!onUpload}>
                <button
                  type="button"
                  onClick={onUpload}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-th-accent-600 bg-th-accent-50 hover:bg-th-accent-100 border border-th-accent-200/80 rounded-xl transition-all cursor-pointer active:scale-95 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50"
                >
                  <Paperclip size={13} />
                  <span>Загрузить файл</span>
                </button>
              </If>
            </div>

            <If is={!isReadOnly}>
              <div className="mx-4 mt-3 p-2.5 bg-amber-50/90 border border-amber-200/80 rounded-xl flex items-start gap-2 text-[11px] text-amber-900 leading-snug dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50">
                <AlertCircle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Внимание:</strong> Не забудьте нажать кнопку <strong>«Сохранить»</strong> в верхней панели документа, чтобы вложения сохранились!
                </span>
              </div>
            </If>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 min-h-0">
              <If is={attachments.length === 0}>
                <div className="py-8 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs dark:border-th-high">
                  <Paperclip size={15} />
                  <span>Нет прикреплённых файлов</span>
                </div>
              </If>
              <If is={attachments.length > 0}>
                {attachments.map((file, idx) => (
                  <div
                    key={file.id}
                    onClick={() => onPreview(file)}
                    className="rounded-xl border border-slate-100 bg-slate-50/40 p-3 cursor-pointer hover:bg-slate-100/70 hover:border-slate-200 transition-all group dark:border-th-high dark:bg-th-base/40 dark:hover:bg-th-high/70 dark:hover:border-th-high"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-slate-300 w-4 flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-th-accent-100 text-th-accent-600 group-hover:scale-105 transition-transform dark:bg-th-accent-900/35 dark:text-th-accent-400">
                        <FileText size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Tooltip title={file.name}>
                            <p
                              className="text-xs font-semibold text-slate-900 truncate group-hover:text-th-accent-600 transition-colors dark:text-slate-100"
                            >
                              {file.name}
                            </p>
                          </Tooltip>
                          <If is={!!file.file}>
                            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[9px] font-bold rounded-md flex-shrink-0 dark:bg-amber-900/35 dark:text-amber-400">
                              Новое
                            </span>
                          </If>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">
                          {[file.type, file.size].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <Tooltip title="Просмотр">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPreview(file);
                          }}
                          aria-label="Просмотр"
                          className="text-slate-400 hover:text-th-accent-600 transition-colors flex-shrink-0 cursor-pointer"
                        >
                          <Eye size={13} />
                        </button>
                      </Tooltip>
                      <If is={!!file.url}>
                        <Tooltip title="Скачать">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDownload(file);
                            }}
                            aria-label="Скачать"
                            className="text-slate-400 hover:text-th-accent-600 transition-colors flex-shrink-0 cursor-pointer"
                          >
                            <Download size={13} />
                          </button>
                        </Tooltip>
                      </If>
                      <If is={!isReadOnly && !!onRemove}>
                        <Tooltip title="Удалить файл">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemove?.(file);
                            }}
                            aria-label="Удалить файл"
                            className="text-slate-400 hover:text-rose-500 transition-colors flex-shrink-0 cursor-pointer"
                          >
                            <X size={13} />
                          </button>
                        </Tooltip>
                      </If>
                    </div>
                  </div>
                ))}
              </If>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
};

