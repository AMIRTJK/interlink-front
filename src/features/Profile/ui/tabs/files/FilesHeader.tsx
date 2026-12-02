import { useRef } from "react";
import { Upload, LayoutGrid, List, FolderPlus, Loader2 } from "lucide-react";
import { If } from "@shared/ui";
import { THEMES } from "@widgets/layout/ui/designSettings";
import { useDesignSettings } from "@widgets/layout/ui/useDesignSettings";
import type {
	TFilesSort,
	TFilesSortDir,
	TFilesViewContext,
	TFilesViewMode,
} from "./filesTabModel";
import { FilesHeaderTabs } from "./FilesHeaderTabs";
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
	personalCount: number;
	sharedCount: number;
	unreadSharedCount?: number;
	onCreateFolderClick: () => void;
	viewContext: TFilesViewContext;
	onViewContextChange: (val: TFilesViewContext) => void;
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
	personalCount,
	sharedCount,
	unreadSharedCount = 0,
	onCreateFolderClick,
	viewContext,
	onViewContextChange,
}: IProps) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { currentTheme, isDarkMode } = useDesignSettings();
	const theme = THEMES[currentTheme] || THEMES.emerald;
	const accent = isDarkMode ? theme.dark : theme.light;

	return (
		<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
			<FilesHeaderTabs
				viewContext={viewContext}
				onViewContextChange={onViewContextChange}
				personalCount={personalCount}
				sharedCount={sharedCount}
				unreadSharedCount={unreadSharedCount}
			/>

			<div className="flex flex-wrap items-center gap-2.5">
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
					accent={accent}
				/>

				<div className="h-[38px] flex items-center gap-0.5 ui-glass-soft bg-slate-100 dark:bg-th-raised p-1 rounded-full border border-slate-200/50 dark:border-th-high/50">
					<button
						onClick={() => onViewModeChange("grid")}
						aria-label="Плитка"
						aria-pressed={viewMode === "grid"}
						className={`h-full aspect-square flex items-center justify-center rounded-full transition-all cursor-pointer ${
							viewMode === "grid"
								? `bg-linear-to-r ${theme.gradient} text-white shadow-sm`
								: "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
						}`}
					>
						<LayoutGrid size={15} />
					</button>
					<button
						onClick={() => onViewModeChange("list")}
						aria-label="Список"
						aria-pressed={viewMode === "list"}
						className={`h-full aspect-square flex items-center justify-center rounded-full transition-all cursor-pointer ${
							viewMode === "list"
								? `bg-linear-to-r ${theme.gradient} text-white shadow-sm`
								: "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
						}`}
					>
						<List size={15} />
					</button>
				</div>

				<If is={viewContext === "personal"}>
					<button
						onClick={onCreateFolderClick}
						className="flex items-center gap-2 px-4 py-2 whitespace-nowrap shrink-0 ui-glass-soft bg-white dark:bg-th-raised hover:bg-slate-50 dark:hover:bg-th-high text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-th-high font-semibold rounded-full text-sm shadow-sm cursor-pointer transition-all"
					>
						<FolderPlus
							size={16}
							className="text-slate-400 dark:text-zinc-400"
						/>
						<span>Создать папку</span>
					</button>
				</If>

				<If is={viewContext === "personal"}>
					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						disabled={isUploading}
						aria-busy={isUploading}
						className={`bg-gradient-to-r ${theme.gradient} flex items-center gap-2 px-4 py-2 whitespace-nowrap shrink-0 text-white font-semibold rounded-full text-sm shadow-md transition-all ${
							isUploading
								? "opacity-70 cursor-not-allowed"
								: "cursor-pointer hover:shadow-lg hover:brightness-105"
						}`}
					>
						{isUploading ? (
							<Loader2 size={16} className="animate-spin" />
						) : (
							<Upload size={16} />
						)}
						<span>Загрузить</span>
					</button>
				</If>
			</div>
		</div>
	);
};
