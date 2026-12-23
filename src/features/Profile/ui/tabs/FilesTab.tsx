import { useMemo, Suspense } from "react";
import { useFilesData } from "./files/useFilesData";
import { FilesSidebar } from "./files/FilesSidebar";
import { FilesHeader } from "./files/FilesHeader";
import { CategoryFilters } from "./files/CategoryFilters";
import { FilesListSection } from "./files/FilesListSection";
import { StorageUsage } from "./files/StorageUsage";
import { FilesDragOverlay } from "./files/FilesDragOverlay";
import { FilesComingSoonState } from "./files/FilesComingSoonState";
import { FilesModals } from "./files/FilesModals";
import { FilesAnalytics } from "./files/lazyModals";
import { useFilesSelection } from "./files/useFilesSelection";
import { useFilesTabActions } from "./files/useFilesTabActions";
import { useFileUpload } from "./files/useFileUpload";
import { useFilesViewMode } from "./files/useFilesViewMode";
import { UploadingFiles } from "./files/UploadingFiles";
import { useFilesFilters } from "./files/useFilesFilters";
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
	const {
		viewContext,
		activeFolderId,
		searchQuery,
		sortBy,
		sortDir,
		filesPage,
		setViewContext,
		setActiveFolderId,
		setSearchQuery,
		setSortBy,
		toggleSortDir,
		setFilesPage,
	} = useFilesFilters();
	const { viewMode, handleViewModeChange } = useFilesViewMode();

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
		viewContext === "shared"
			? sharedFiles
			: viewContext === "favorites"
				? pinnedFiles
				: personalCurrentFiles;
	const currentFolders =
		viewContext === "shared"
			? sharedFolders
			: viewContext === "favorites"
				? []
				: personalCurrentFolders;
	const isLoadingCurrent =
		viewContext === "shared" ? isLoadingSharedFiles : isLoadingFiles;
	const currentPagination =
		viewContext === "shared"
			? sharedFilesPagination
			: viewContext === "favorites"
				? undefined
				: filesPagination;

	const selection = useFilesSelection(currentFiles);

	const actions = useFilesTabActions({
		data,
		activeFolderId,
		setActiveFolderId,
		selectedFileIds: selection.selectedFileIds,
		clearSelection: selection.clear,
	});

	const { uploads, isUploading, uploadFiles } = useFileUpload(activeFolderId);

	const isListView =
		viewContext === "personal" ||
		viewContext === "shared" ||
		viewContext === "favorites";

	const handleViewContextChange = (
		ctx: Parameters<typeof setViewContext>[0],
	) => {
		setViewContext(ctx);
		selection.clear();
		if (ctx === "shared" && unreadSharedCount > 0) {
			onSharedFilesViewed?.();
		}
	};

	return (
		<div className="files-tab-container w-full overflow-x-hidden flex flex-col lg:flex-row gap-4 lg:gap-5 items-stretch min-h-[620px]">
			<FilesSidebar
				viewContext={viewContext}
				onViewContextChange={handleViewContextChange}
				onUpload={uploadFiles}
				isUploading={isUploading}
				personalCount={allFilesCount}
				sharedCount={sharedFolders.length}
				favoritesCount={pinnedFiles.length}
				unreadSharedCount={unreadSharedCount}
			/>

			<FilesDragOverlay
				enabled={viewContext === "personal"}
				isUploading={isUploading}
				onUpload={uploadFiles}
			>
				<div className="h-full rounded-3xl bg-[#f4f6fc] dark:bg-th-base/40 border border-slate-200/70 dark:border-th-raised p-4 sm:p-6 flex flex-col gap-5">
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

					<If is={viewContext === "trash" || viewContext === "ai"}>
						<FilesComingSoonState
							mode={viewContext === "trash" ? "trash" : "ai"}
						/>
					</If>

					<If is={isListView}>
						<div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
							<If is={viewContext !== "favorites"}>
								<CategoryFilters
									categories={
										viewContext === "shared"
											? sharedCategoriesList
											: categoriesList
									}
									activeCategory={activeCategoryId}
									onCategorySelect={(id) => {
										setActiveFolderId(id);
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
													actions.handleOpenRenameFolder(
														cat.name,
														Number(cat.id),
													)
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
														actions.setShareItem({
															item: folder,
															type: "folder",
														});
												}
											: undefined
									}
								/>
							</If>

							<If is={viewContext === "favorites"}>
								<h2 className="text-base font-bold text-slate-800 dark:text-zinc-100">
									Избранные файлы
								</h2>
							</If>

							<FilesHeader
								searchQuery={searchQuery}
								onSearchChange={setSearchQuery}
								sortBy={sortBy}
								onSortChange={setSortBy}
								sortDir={sortDir}
								onSortDirToggle={toggleSortDir}
								viewMode={viewMode}
								onViewModeChange={handleViewModeChange}
								onUpload={uploadFiles}
								isUploading={isUploading}
								onCreateFolderClick={() => actions.setAddCategoryOpen(true)}
								viewContext={viewContext}
							/>
						</div>

						<If is={viewContext === "personal"}>
							<UploadingFiles uploads={uploads} viewMode={viewMode} />
						</If>

						<div className="flex-1">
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
						</div>

						<If is={viewContext === "personal"}>
							<StorageUsage meta={meta} files={files} />
						</If>
					</If>
				</div>
			</FilesDragOverlay>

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
