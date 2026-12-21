import { useCallback, useState } from "react";
import type { IApiFile } from "./lib";

export const useFilesSelection = (currentFiles: IApiFile[]) => {
	const [selectedFileIds, setSelectedFileIds] = useState<number[]>([]);
	const [prevFiles, setPrevFiles] = useState<IApiFile[]>(currentFiles);

	if (prevFiles !== currentFiles) {
		setPrevFiles(currentFiles);
		if (selectedFileIds.length > 0) {
			const existingIds = new Set(currentFiles.map((f) => f.id));
			const valid = selectedFileIds.filter((id) => existingIds.has(id));
			if (valid.length !== selectedFileIds.length) {
				setSelectedFileIds(valid);
			}
		}
	}

	const toggle = useCallback((id: number) => {
		setSelectedFileIds((prev) =>
			prev.includes(id)
				? prev.filter((fileId) => fileId !== id)
				: [...prev, id],
		);
	}, []);

	const selectAll = (ids: number[]) =>
		setSelectedFileIds((prev) => Array.from(new Set([...prev, ...ids])));

	const deselectAll = (ids: number[]) =>
		setSelectedFileIds((prev) => prev.filter((id) => !ids.includes(id)));

	const clear = () => setSelectedFileIds([]);

	return { selectedFileIds, toggle, selectAll, deselectAll, clear };
};

export type TFilesSelection = ReturnType<typeof useFilesSelection>;
