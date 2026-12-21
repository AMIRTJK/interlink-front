import { motion, AnimatePresence } from "framer-motion";
import { Eye, Paperclip, Download } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import type { AttachedFile } from "../../types";
import { downloadAttachment } from "../../lib/utils";

interface IProps {
  attachments?: AttachedFile[];
  isOpen: boolean;
  onToggle: () => void;
  onPreview: (file: AttachedFile) => void;
}

export const PreviewAttachmentsMenu = ({
  attachments,
  isOpen: showAttachments,
  onToggle,
  onPreview,
}: IProps) => (
  <If is={attachments !== undefined && attachments.length > 0}>
    <div className="relative">
      <button
        type="button"
        onClick={() => onToggle()}
        className={cn(
          "flex items-center gap-2 px-3.5 py-2 bg-th-high hover:bg-th-higher border border-th-higher text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer select-none",
          showAttachments && "bg-th-higher border-slate-500"
        )}
      >
        <Paperclip size={14} className="text-th-accent-400" />
        <span className="hidden md:inline">Вложения</span>
        <span className="flex items-center justify-center bg-th-accent-500/20 text-th-accent-300 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {attachments!.length}
        </span>
      </button>
      
      <AnimatePresence>
        <If is={showAttachments}>
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-72 bg-th-raised border border-th-high rounded-2xl shadow-2xl p-4 z-50 flex flex-col gap-3 font-sans"
          >
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Список вложений ({attachments!.length})
            </p>
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
              {attachments!.map((file) => (
                <div
                  key={file.id}
                  onClick={() => onPreview(file)}
                  className="flex items-center gap-3 px-3 py-2 bg-th-high/50 hover:bg-th-high border border-th-higher/50 hover:border-slate-500 rounded-xl text-xs text-slate-200 cursor-pointer transition-all group"
                >
                  <Paperclip size={14} className="text-th-accent-400 flex-shrink-0 group-hover:scale-105 transition-transform" />
                  <div className="min-w-0 flex-1">
                    <Tooltip title={file.name}>
                      <p className="font-semibold truncate text-slate-100 group-hover:text-th-accent-300 transition-colors">
                        {file.name}
                      </p>
                    </Tooltip>
                    <p className="text-[10px] text-slate-400">
                      {file.file ? `${file.size} · не сохранён` : file.size}
                    </p>
                  </div>
                  <Tooltip title="Просмотр вложения">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreview(file);
                      }}
                      aria-label="Просмотр вложения"
                      className="text-slate-400 hover:text-th-accent-400 transition-colors flex-shrink-0 cursor-pointer"
                    >
                      <Eye size={14} />
                    </button>
                  </Tooltip>
                  <If is={!!file.url}>
                    <Tooltip title="Скачать">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadAttachment(file);
                        }}
                        aria-label="Скачать"
                        className="text-slate-400 hover:text-th-accent-400 transition-colors flex-shrink-0 cursor-pointer"
                      >
                        <Download size={14} />
                      </button>
                    </Tooltip>
                  </If>
                </div>
              ))}
            </div>
          </motion.div>
        </If>
      </AnimatePresence>
    </div>
  </If>
);
