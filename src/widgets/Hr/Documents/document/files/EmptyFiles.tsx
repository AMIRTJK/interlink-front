import { Paperclip } from "lucide-react";
import { UploadButton } from "./UploadButton";
import type { TFileUploads } from "./useFileUploads";

/** Крупная зона для первого файла; перетаскивание принимает вся рабочая область. */
export const EmptyFiles = ({ uploads }: { uploads: TFileUploads }) => (
  <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-zinc-300 p-6 text-center dark:border-th-higher">
    <span className="grid size-14 place-items-center rounded-full bg-th-accent-500/10 text-th-accent-600 dark:text-th-accent-400">
      <Paperclip size={26} strokeWidth={1.75} aria-hidden />
    </span>
    <div>
      <p className="text-base font-semibold text-slate-800 dark:text-slate-100">Файлов пока нет</p>
      <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-300">
        Перетащите сюда скан или фотографию либо выберите файл на компьютере.
      </p>
    </div>
    <UploadButton uploads={uploads} className="w-full max-w-72" />
  </div>
);
