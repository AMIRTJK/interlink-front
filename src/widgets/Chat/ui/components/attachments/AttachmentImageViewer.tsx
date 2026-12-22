import { AnimatePresence, motion } from "framer-motion";
import { Download, ImageIcon, X } from "lucide-react";
import type { MessageAttachment } from "../../../model";

interface IProps {
  selectedImage: MessageAttachment | null;
  onClose: () => void;
  onDownload: (attachment: MessageAttachment) => void;
}

/** Полноразмерный просмотр фото по центру экрана. Рендерится в портал. */
export const AttachmentImageViewer = ({
  selectedImage,
  onClose,
  onDownload,
}: IProps) => (
  <AnimatePresence>
    {selectedImage && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgb(var(--th-shadow-rgb)/0.85)] backdrop-blur-md p-4 overflow-hidden"
        onClick={() => onClose()}
      >
        <div
          className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 px-5 py-3 rounded-2xl bg-[rgb(var(--th-on-accent-rgb)/0.1)] backdrop-blur-xl border border-[rgb(var(--th-on-accent-rgb)/0.15)] max-w-4xl mx-auto text-[var(--th-on-accent)] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 min-w-0 pr-4">
            <ImageIcon className="w-4 h-4 text-[rgb(var(--th-accent-2-rgb))] flex-shrink-0" />
            <span className="text-sm font-semibold truncate">
              {selectedImage.name}
            </span>
            {selectedImage.size && (
              <span className="text-xs text-[var(--th-on-accent-faint)] flex-shrink-0">
                ({selectedImage.size})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => onDownload(selectedImage)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[rgb(var(--th-accent-rgb))] hover:bg-[rgb(var(--th-accent-2-rgb))] text-[var(--th-on-accent)] text-xs font-semibold transition-all duration-150 hover:scale-105 cursor-pointer shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Скачать</span>
            </button>
            <button
              type="button"
              onClick={() => onClose()}
              className="w-8 h-8 rounded-xl bg-[rgb(var(--th-on-accent-rgb)/0.1)] hover:bg-[rgb(var(--th-on-accent-rgb)/0.2)] text-[var(--th-on-accent-muted)] hover:text-[var(--th-on-accent)] flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.2 }}
          src={selectedImage.preview}
          alt={selectedImage.name}
          decoding="async"
          className="max-w-[92vw] max-h-[82vh] object-contain rounded-2xl shadow-2xl mt-12 select-none"
          onClick={(e) => e.stopPropagation()}
        />
      </motion.div>
    )}
  </AnimatePresence>
);
