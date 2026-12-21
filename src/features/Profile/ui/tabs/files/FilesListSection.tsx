import type { ComponentProps, Dispatch, SetStateAction } from "react";
import { FileGridList } from "./FileGridList";
import { FilesEmptyState, FilesLoadingState } from "./FilesStates";
import type { IApiFile } from "./lib";
import type { TFilesViewContext, TFilesViewMode } from "./filesTabModel";
import type { TFilesSelection } from "./useFilesSelection";
import type { TFilesTabActions } from "./useFilesTabActions";

interface IProps {
	isLoadingCurrent: boolean;
	currentFiles: IApiFile[];
	currentFolders: readonly unknown[];
	currentPagination: ComponentProps<typeof FileGridList>["pagination"];
	viewContext: TFilesViewContext;
	viewMode: TFilesViewMode;
	selection: TFilesSelection;
	actions: TFilesTabActions;
	setFilesPage: Dispatch<SetStateAction<number>>;
}

/** Файлы и подпапки текущей папки: загрузка, пустое состояние или сетка/список. */
export const FilesListSection = ({
	isLoadingCurrent,
	currentFiles,
	currentFolders,
	currentPagination,
	viewContext,
	viewMode,
	selection,
	actions,
	setFilesPage,
}: IProps) => (
	<>
		{isLoadingCurrent ? (
			<FilesLoadingState />
		) : currentFiles.length === 0 && currentFolders.length === 0 ? (
			<FilesEmptyState viewContext={viewContext} />
		) : (
			<div className="space-y-8 animate-in fade-in duration-200">
				{/* Files View */}
				<FileGridList
					files={currentFiles}
					viewMode={viewMode}
					selectedFileIds={selection.selectedFileIds}
					onToggleSelectFile={selection.toggle}
					onView={actions.setPreviewFile}
					onTogglePin={
						viewContext === "personal"
							? actions.handleTogglePin
							: undefined
					}
					onDelete={
						viewContext === "personal"
							? actions.handleDeleteFileConfirm
							: undefined
					}
					onMove={
						viewContext === "personal" ? actions.setMovingFile : undefined
					}
					onShare={
						viewContext === "personal"
							? (file) =>
									actions.setShareItem({ item: file, type: "file" })
							: undefined
					}
					showSharedWith={viewContext === "personal"}
					pagination={currentPagination}
					onPageChange={setFilesPage}
					onSelectAll={selection.selectAll}
					onDeselectAll={selection.deselectAll}
					onReorderFiles={
						viewContext === "personal"
							? actions.handleReorderFiles
							: undefined
					}
				/>
			</div>
		)}
	</>
);
