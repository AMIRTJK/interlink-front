import {
	Trash2,
	Eye,
	Download,
	Folder,
	Share2,
	GripVertical,
	Star,
} from "lucide-react";
import { Tooltip, If } from "@shared/ui";
import { IApiFile, formatBytes, getUserFullName } from "./lib";
import { UserAvatar } from "./UserAvatar";
import { SharedAccessCell } from "./SharedAccessCell";
import { getSmallIcon, getTypeBadge } from "./fileRowVisuals";
import { downloadFile, formatFileDate } from "./fileListLib";

interface IProps {
	file: IApiFile;
	index: number;
	isSelected: boolean;
	isDragging: boolean;
	isOver: boolean;
	isReorderable: boolean;
	showSharedWith?: boolean;
	onDragStart: (e: React.DragEvent, index: number) => void;
	onDragOver: (e: React.DragEvent, index: number) => void;
	onDrop: (e: React.DragEvent, index: number) => void;
	onDragEnd: () => void;
	onToggleSelectFile: (id: number) => void;
	onView: (file: IApiFile) => void;
	onTogglePin?: (file: IApiFile) => void;
	onMove?: (file: IApiFile) => void;
	onShare?: (file: IApiFile) => void;
	onDelete?: (id: number) => void;
}

export const FileListRow = ({
	file,
	index,
	isSelected,
	isDragging,
	isOver,
	isReorderable,
	showSharedWith,
	onDragStart,
	onDragOver,
	onDrop,
	onDragEnd,
	onToggleSelectFile,
	onView,
	onTogglePin,
	onMove,
	onShare,
	onDelete,
}: IProps) => {
	return (
		<tr
			draggable={isReorderable}
			onDragStart={(e) => onDragStart(e, index)}
			onDragOver={(e) => onDragOver(e, index)}
			onDrop={(e) => onDrop(e, index)}
			onDragEnd={onDragEnd}
			className={`group transition-all ${
				isDragging ? "opacity-30 bg-th-accent-50/50 dark:bg-th-accent-950/20" : ""
			} ${
				isOver ? "border-t-2 border-t-th-accent-500 bg-th-accent-50/30 dark:bg-th-accent-950/30" : "hover:bg-slate-50/50 dark:hover:bg-th-raised/40"
			}`}
		>
			{/* Checkbox */}
			<If is={!!showSharedWith}>
				<td className="py-3 px-2 text-center">
					<input
						type="checkbox"
						checked={isSelected}
						onChange={() => onToggleSelectFile(file.id)}
						className="rounded border-slate-200 dark:border-th-raised text-th-accent-600 focus:ring-th-accent-500/20 w-4 h-4 cursor-pointer"
					/>
				</td>
			</If>

			{/* Name */}
			<td className="py-3 px-3 min-w-0">
				<div className="flex items-center gap-2.5 min-w-0">
					<If is={isReorderable}>
						<div
							onClick={(e) => e.stopPropagation()}
							onMouseDown={(e) => e.stopPropagation()}
							className="cursor-grab active:cursor-grabbing shrink-0"
						>
							<GripVertical size={14} className="text-slate-300 group-hover:text-slate-400" />
						</div>
					</If>
					<div className="shrink-0">{getSmallIcon(file)}</div>
					<span
						onClick={() => onView(file)}
						title={file.original_name}
						className="text-sm font-bold text-slate-800 dark:text-zinc-200 hover:text-th-accent-600 transition-colors cursor-pointer truncate min-w-0"
					>
						{file.original_name}
					</span>
				</div>
			</td>

			{/* Owner */}
			<td className="py-3 px-2 min-w-0">
				<div className="flex items-center gap-2 min-w-0">
					<div className="shrink-0">
						<UserAvatar user={file.owner} size={30} />
					</div>
					<div className="min-w-0 flex-1">
						<div className="text-xs font-bold text-slate-700 dark:text-zinc-300 truncate">
							{getUserFullName(file.owner)}
						</div>
						<div className="text-[11px] text-slate-400 dark:text-zinc-500 truncate">
							{file.owner?.position || "—"}
						</div>
					</div>
				</div>
			</td>

			{/* Shared access */}
			<If is={!!showSharedWith}>
				<td className="py-3 px-2">
					<SharedAccessCell fileId={file.id} />
				</td>
			</If>

			{/* Type */}
			<td className="py-3 px-2">{getTypeBadge(file)}</td>

			{/* Size */}
			<td className="py-3 px-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 whitespace-nowrap">
				{formatBytes(file.size)}
			</td>

			{/* Date */}
			<td className="py-3 px-2 text-xs font-semibold text-slate-400 dark:text-zinc-500 whitespace-nowrap truncate">
				{formatFileDate(file.created_at)}
			</td>

			{/* Actions */}
			<td className="py-3 px-2 text-right">
				<div className="flex items-center justify-end gap-0.5">
					{onTogglePin && (
						<Tooltip
							title={file.is_starred ? "Убрать из избранного" : "В избранное"}
						>
							<button
								type="button"
								onClick={() => onTogglePin(file)}
								className={`p-1.5 rounded-lg transition-all cursor-pointer ${
									file.is_starred
										? "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20"
										: "text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-th-raised"
								}`}
							>
								<Star
									size={15}
									className={file.is_starred ? "fill-amber-400" : ""}
								/>
							</button>
						</Tooltip>
					)}

					<Tooltip title="Просмотр">
						<button
							type="button"
							onClick={() => onView(file)}
							className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-th-raised rounded-lg transition-all cursor-pointer"
						>
							<Eye size={15} />
						</button>
					</Tooltip>

					<Tooltip title="Скачать">
						<button
							type="button"
							onClick={() => downloadFile(file)}
							className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-th-raised rounded-lg transition-all cursor-pointer"
						>
							<Download size={15} />
						</button>
					</Tooltip>

					{onMove && (
						<Tooltip title="Переместить">
							<button
								type="button"
								onClick={() => onMove(file)}
								className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-th-raised rounded-lg transition-all cursor-pointer"
							>
								<Folder size={15} />
							</button>
						</Tooltip>
					)}

					{onShare && (
						<Tooltip title="Поделиться">
							<button
								type="button"
								onClick={() => onShare(file)}
								className="p-1.5 text-slate-400 hover:text-th-accent-600! dark:hover:text-th-accent-400! hover:bg-slate-100 dark:hover:bg-th-raised rounded-lg transition-all cursor-pointer"
							>
								<Share2 size={15} />
							</button>
						</Tooltip>
					)}

					{onDelete && (
						<Tooltip title="Удалить">
							<button
								type="button"
								onClick={() => onDelete(file.id)}
								className="p-1.5 text-slate-400 hover:text-red-600! hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all cursor-pointer"
							>
								<Trash2 size={15} />
							</button>
						</Tooltip>
					)}
				</div>
			</td>
		</tr>
	);
};
