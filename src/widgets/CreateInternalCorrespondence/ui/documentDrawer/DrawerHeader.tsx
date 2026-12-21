import { Eye, Download, Trash, X } from "lucide-react";
import type { RegistryItem } from "../../types";

interface IProps {
  item: RegistryItem;
  onClose: () => void;
}

export const DrawerHeader = ({ item, onClose }: IProps) => (
<div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white dark:border-th-high dark:bg-th-raised">
  <div className="flex items-center gap-3">
    <div className="w-9 h-9 rounded-xl bg-th-accent-600 flex items-center justify-center flex-shrink-0">
      <Eye size={17} className="text-white" />
    </div>
    <div>
      <p className="text-base font-bold text-slate-900 leading-tight dark:text-slate-100">
        Просмотр документа
      </p>
      <p className="text-xs text-slate-400 font-medium">
        {item.inboundNumber} · {item.outboundNumber}
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <button className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors text-sm font-semibold dark:bg-th-raised dark:border-th-high dark:text-slate-200 dark:hover:bg-th-high">
      <Download size={14} />
      <span>Скачать</span>
    </button>
    <button className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-colors text-sm font-semibold dark:bg-th-raised dark:border-th-high dark:text-slate-200">
      <Trash size={14} />
      <span>Удалить</span>
    </button>
    <button
      onClick={onClose}
      className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors text-sm font-semibold dark:bg-th-raised dark:border-th-high dark:text-slate-200 dark:hover:bg-th-high"
    >
      <X size={14} />
      <span>Закрыть</span>
    </button>
  </div>
</div>
);
