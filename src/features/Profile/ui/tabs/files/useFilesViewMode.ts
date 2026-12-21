import { useState } from "react";
import {
	PROFILE_FILES_VIEW_MODE_STORAGE_KEY,
	type TFilesViewMode,
} from "./filesTabModel";

/** Режим отображения файлов (сетка/список), запомненный в localStorage. */
export const useFilesViewMode = () => {
	const [viewMode, setViewMode] = useState<TFilesViewMode>(() => {
		try {
			const saved = localStorage.getItem(PROFILE_FILES_VIEW_MODE_STORAGE_KEY);
			if (saved === "grid" || saved === "list") return saved;
		} catch {
			// localStorage недоступен
		}
		return "grid";
	});

	const handleViewModeChange = (mode: TFilesViewMode) => {
		setViewMode(mode);
		try {
			localStorage.setItem(PROFILE_FILES_VIEW_MODE_STORAGE_KEY, mode);
		} catch {
			// localStorage недоступен
		}
	};

	return { viewMode, handleViewModeChange };
};
