import { memo } from "react";
import { IApiFile } from "./lib";
import { FileListHeader } from "./FileListHeader";
import { FileListRow } from "./FileListRow";
import { useFileDragReorder } from "./useFileDragReorder";

interface IProps {
	files: IApiFile[];
	selectedFileIds: number[];
	onToggleSelectFile: (id: number) => void;
	onView: (file: IApiFile) => void;
	onTogglePin?: (file: IApiFile) => void;
	onDelete?: (id: number) => void;
	onMove?: (file: IApiFile) => void;
	onShare?: (file: IApiFile) => void;
	showSharedWith?: boolean;
	onSelectAll?: (ids: number[]) => void;
	onDeselectAll?: (ids: number[]) => void;
	onReorderFiles?: (fileIds: number[]) => void;
}

export const FileList = memo(({
	files,
	selectedFileIds,
	onToggleSelectFile,
	onView,
	onTogglePin,
	onDelete,
	onMove,
	onShare,
	showSharedWith,
	onSelectAll,
	onDeselectAll,
	onReorderFiles,
}: IProps) => {
	const {
		draggedIndex,
		dragOverIndex,
		handleDragStart,
		handleDragOver,
		handleDrop,
		handleDragEnd,
	} = useFileDragReorder(files, onReorderFiles);

	return (
		<div className="w-full overflow-hidden bg-white/75 dark:bg-th-base/80 rounded-2xl border border-slate-200/70 dark:border-th-raised px-2 sm:px-3 py-2">
			<table className="w-full table-fixed text-left border-collapse">
				<FileListHeader
					files={files}
					selectedFileIds={selectedFileIds}
					showSharedWith={showSharedWith}
					onSelectAll={onSelectAll}
					onDeselectAll={onDeselectAll}
				/>
				<tbody className="divide-y divide-slate-100/90 dark:divide-th-raised/50">
					{files.map((file, index) => (
						<FileListRow
							key={file.id}
							file={file}
							index={index}
							isSelected={selectedFileIds.includes(file.id)}
							isDragging={draggedIndex === index}
							isOver={dragOverIndex === index}
							isReorderable={!!onReorderFiles}
							showSharedWith={showSharedWith}
							onDragStart={handleDragStart}
							onDragOver={handleDragOver}
							onDrop={handleDrop}
							onDragEnd={handleDragEnd}
							onToggleSelectFile={onToggleSelectFile}
							onView={onView}
							onTogglePin={onTogglePin}
							onMove={onMove}
							onShare={onShare}
							onDelete={onDelete}
						/>
					))}
				</tbody>
			</table>
		</div>
	);
});
