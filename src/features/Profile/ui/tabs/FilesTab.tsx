import { useMemo, useState, Suspense } from "react";
import { useFilesData } from "./files/useFilesData";
import { FilesHeader } from "./files/FilesHeader";
import { CategoryFilters } from "./files/CategoryFilters";
import { PinnedFiles } from "./files/PinnedFiles";
import { FilesListSection } from "./files/FilesListSection";
import { StorageUsage } from "./files/StorageUsage";
import { FilesDropzone } from "./files/FilesDropzone";
import { FilesModals } from "./files/FilesModals";
import { FilesAnalytics } from "./files/lazyModals";
import { useFilesSelection } from "./files/useFilesSelection";
import { useFilesTabActions } from "./files/useFilesTabActions";
import { useFileUpload } from "./files/useFileUpload";
import { useFilesViewMode } from "./files/useFilesViewMode";
import { UploadingFiles } from "./files/UploadingFiles";
import {
	type TFilesSort,
	type TFilesSortDir,
	type TFilesViewContext,
} from "./files/filesTabModel";
import { If, Loader } from "@shared/ui";
import "./FilesTab.css";

interface IFilesTabProps {
	unreadSharedCount?: number;
	onSharedFilesViewed?: () => void;
}

export const FilesTab = ({
	unreadSharedCount = 0,
	onSharedFilesViewed,
}: IFilesTabProps) => {
	const [activeFolderId, setActiveFolderId] = useState<number | "all">("all");
	const [viewContext, setViewContext] = useState<TFilesViewContext>("personal");
	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<TFilesSort>("manual");
	const [sortDir, setSortDir] = useState<TFilesSortDir>("desc");
	const { viewMode, handleViewModeChange } = useFilesViewMode();
	const [filesPage, setFilesPage] = useState(1);

	const filesParams = useMemo(
		() => ({
			search: searchQuery,
			sort: sortBy,
			dir: sortDir,
			activeFolderId,
			page: filesPage,
		}),
		[searchQuery, sortBy, sortDir, activeFolderId, filesPage],
	);

	const data = useFilesData(filesParams);

	const {
		files,
		filesPagination,
		sharedFilesPagination,
		folders,
		meta,
		isLoadingFiles,
		categoriesList,
		sharedCategoriesList,
		allFilesCount,
		activeCategoryId,
		pinnedFiles,
		currentFiles: personalCurrentFiles,
		currentFolders: personalCurrentFolders,
		sharedFiles,
		sharedFolders,
		isLoadingSharedFiles,
	} = data;

	const currentFiles =
		viewContext === "shared" ? sharedFiles : personalCurrentFiles;
	const currentFolders =
		viewContext === "shared" ? sharedFolders : personalCurrentFolders;
	const isLoadingCurrent =
		viewContext === "shared" ? isLoadingSharedFiles : isLoadingFiles;
	const currentPagination =
		viewContext === "shared" ? sharedFilesPagination : filesPagination;

	const selection = useFilesSelection(currentFiles);

	const actions = useFilesTabActions({
		data,
		activeFolderId,
		setActiveFolderId,
		selectedFileIds: selection.selectedFileIds,
		clearSelection: selection.clear,
	});

	const { uploads, isUploading, uploadFiles } = useFileUpload(activeFolderId);

	return (
		<div className="files-tab-container space-y-6">
			{/* Header */}
			<FilesHeader
				searchQuery={searchQuery}
				onSearchChange={(q) => {
					setSearchQuery(q);
					setFilesPage(1);
				}}
				sortBy={sortBy}
				onSortChange={(sort) => {
					setSortBy(sort);
					setFilesPage(1);
				}}
				sortDir={sortDir}
				onSortDirToggle={() => {
					setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
					setFilesPage(1);
				}}
				viewMode={viewMode}
				onViewModeChange={handleViewModeChange}
				onUpload={uploadFiles}
				isUploading={isUploading}
				personalCount={allFilesCount}
				sharedCount={sharedFolders.length}
				unreadSharedCount={unreadSharedCount}
				onCreateFolderClick={() => actions.setAddCategoryOpen(true)}
				viewContext={viewContext}
				onViewContextChange={(ctx) => {
					setViewContext(ctx);
					setActiveFolderId("all");
					setFilesPage(1);
					selection.clear();
					if (ctx === "shared" && unreadSharedCount > 0) {
						onSharedFilesViewed?.();
					}
				}}
			/>

			<If is={viewContext === "analytics"}>
				<Suspense
					fallback={
						<div className="flex justify-center items-center min-h-[440px]">
							<Loader />
						</div>
					}
				>
					<FilesAnalytics />
				</Suspense>
			</If>

			<If is={viewContext !== "analytics"}>
				<div className="space-y-6">
					{/* Category/Folder Filters */}
					<CategoryFilters
						categories={
							viewContext === "shared" ? sharedCategoriesList : categoriesList
						}
						activeCategory={activeCategoryId}
						onCategorySelect={(id) => {
							setActiveFolderId(id);
							setFilesPage(1);
							selection.clear();
						}}
						onAddCategoryClick={
							viewContext === "personal"
								? () => actions.setAddCategoryOpen(true)
								: undefined
						}
						onRenameCategory={
							viewContext === "personal"
								? (cat) =>
										actions.handleOpenRenameFolder(cat.name, Number(cat.id))
								: undefined
						}
						onDeleteCategory={
							viewContext === "personal"
								? actions.handleDeleteFolderConfirm
								: undefined
						}
						onShareCategory={
							viewContext === "personal"
								? (cat) => {
										const folder = folders.find(
											(f) => f.id === Number(cat.id),
										);
										if (folder)
											actions.setShareItem({ item: folder, type: "folder" });
									}
								: undefined
						}
					/>

					{/* Starred/Pinned Files */}
					<If is={viewContext === "personal"}>
						<PinnedFiles
							pinnedFiles={pinnedFiles}
							onUnpin={actions.handleTogglePin}
						/>
					</If>

					{/* Drag & Drop Zone */}
					<If is={viewContext === "personal"}>
						<FilesDropzone onUpload={uploadFiles} isUploading={isUploading} />
					</If>

					<If is={viewContext === "personal"}>
						<UploadingFiles uploads={uploads} viewMode={viewMode} />
					</If>

					{/* Files & Subfolders Display */}
					<FilesListSection
						isLoadingCurrent={isLoadingCurrent}
						currentFiles={currentFiles}
						currentFolders={currentFolders}
						currentPagination={currentPagination}
						viewContext={viewContext}
						viewMode={viewMode}
						selection={selection}
						actions={actions}
						setFilesPage={setFilesPage}
					/>

					{/* Storage usage details */}
					<If is={viewContext === "personal"}>
						<StorageUsage meta={meta} files={files} />
					</If>
				</div>
			</If>

			{/* Modals */}
			<FilesModals
				data={data}
				actions={actions}
				selection={selection}
				viewContext={viewContext}
			/>
		</div>
	);
};
export default FilesTab;
