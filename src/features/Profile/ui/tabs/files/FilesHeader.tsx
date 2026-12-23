import { useRef } from "react";
import { Upload, LayoutGrid, List, FolderPlus, Loader2 } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import type {
	TFilesSort,
	TFilesSortDir,
	TFilesViewContext,
	TFilesViewMode,
} from "./filesTabModel";
import { FilesHeaderSearch } from "./FilesHeaderSearch";
import { FilesHeaderSort } from "./FilesHeaderSort";

interface IProps {
	searchQuery: string;
	onSearchChange: (val: string) => void;
	sortBy: TFilesSort;
	onSortChange: (val: TFilesSort) => void;
	sortDir: TFilesSortDir;
	onSortDirToggle: () => void;
	viewMode: TFilesViewMode;
	onViewModeChange: (val: TFilesViewMode) => void;
	onUpload: (files: File[]) => void;
	isUploading: boolean;
	onCreateFolderClick: () => void;
	viewContext: TFilesViewContext;
}

export const FilesHeader = ({
	searchQuery,
	onSearchChange,
	sortBy,
	onSortChange,
	sortDir,
	onSortDirToggle,
	viewMode,
	onViewModeChange,
	onUpload,
	isUploading,
	onCreateFolderClick,
	viewContext,
}: IProps) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	return (
		<div className="flex flex-wrap items-center justify-end gap-2">
			<input
				type="file"
				multiple
				ref={fileInputRef}
				onChange={(e) => {
					const files = Array.from(e.target.files ?? []);
					e.target.value = "";
					if (files.length > 0) onUpload(files);
				}}
				className="hidden!"
			/>

			<FilesHeaderSearch
				searchQuery={searchQuery}
				onSearchChange={onSearchChange}
			/>

			<FilesHeaderSort
				sortBy={sortBy}
				onSortChange={onSortChange}
				sortDir={sortDir}
				onSortDirToggle={onSortDirToggle}
			/>

			<If is={viewContext === "personal"}>
				<Tooltip title="Загрузить файлы">
					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						disabled={isUploading}
						aria-label="Загрузить файлы"
						aria-busy={isUploading}
						className={`h-[38px] w-[38px] shrink-0 flex items-center justify-center rounded-full bg-white dark:bg-th-raised border border-slate-200 dark:border-th-high text-slate-600 dark:text-zinc-200 shadow-xs transition-all ${
							isUploading
								? "opacity-70 cursor-not-allowed"
								: "cursor-pointer hover:bg-slate-50 dark:hover:bg-th-high hover:text-blue-600"
						}`}
					>
						{isUploading ? (
							<Loader2 size={16} className="animate-spin" />
						) : (
							<Upload size={16} />
						)}
					</button>
				</Tooltip>
			</If>

			<div className="h-[38px] flex items-center gap-0.5 bg-white dark:bg-th-raised p-1 rounded-full border border-slate-200 dark:border-th-high shadow-xs">
				<button
					type="button"
					onClick={() => onViewModeChange("grid")}
					aria-label="Плитка"
					aria-pressed={viewMode === "grid"}
					className={`h-full aspect-square flex items-center justify-center rounded-full transition-all cursor-pointer ${
						viewMode === "grid"
							? "bg-blue-600 text-white shadow-sm"
							: "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
					}`}
				>
					<LayoutGrid size={15} />
				</button>
				<button
					type="button"
					onClick={() => onViewModeChange("list")}
					aria-label="Список"
					aria-pressed={viewMode === "list"}
					className={`h-full aspect-square flex items-center justify-center rounded-full transition-all cursor-pointer ${
						viewMode === "list"
							? "bg-blue-600 text-white shadow-sm"
							: "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
					}`}
				>
					<List size={15} />
				</button>
			</div>

			<If is={viewContext === "personal"}>
				<button
					type="button"
					onClick={onCreateFolderClick}
					className="h-[38px] flex items-center gap-2 px-4 whitespace-nowrap shrink-0 bg-white dark:bg-th-raised hover:bg-slate-50 dark:hover:bg-th-high text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-th-high font-semibold rounded-full text-xs sm:text-sm shadow-xs cursor-pointer transition-all"
				>
					<FolderPlus
						size={15}
						className="text-slate-500 dark:text-zinc-400"
					/>
					<span>Создать папку</span>
				</button>
			</If>
		</div>
	);
};
