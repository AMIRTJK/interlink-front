import { useRef, useState, type ReactNode } from "react";
import { UploadCloud } from "lucide-react";
import { If } from "@shared/ui";

interface IProps {
	enabled: boolean;
	isUploading: boolean;
	onUpload: (files: File[]) => void;
	children: ReactNode;
}

/** Оборачивает рабочую область файлов: при перетаскивании файлов с ПК показывает оверлей загрузки. */
export const FilesDragOverlay = ({
	enabled,
	isUploading,
	onUpload,
	children,
}: IProps) => {
	const [isDragOver, setIsDragOver] = useState(false);
	const dragDepthRef = useRef(0);

	const canDrop = enabled && !isUploading;

	const hasFiles = (e: React.DragEvent) =>
		Array.from(e.dataTransfer.types ?? []).includes("Files");

	return (
		<div
			className="relative flex-1 min-w-0"
			onDragEnter={(e) => {
				if (!canDrop || !hasFiles(e)) return;
				e.preventDefault();
				dragDepthRef.current += 1;
				setIsDragOver(true);
			}}
			onDragOver={(e) => {
				if (!canDrop || !hasFiles(e)) return;
				e.preventDefault();
			}}
			onDragLeave={(e) => {
				if (!canDrop || !hasFiles(e)) return;
				dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
				if (dragDepthRef.current === 0) setIsDragOver(false);
			}}
			onDrop={(e) => {
				if (!canDrop || !hasFiles(e)) return;
				e.preventDefault();
				dragDepthRef.current = 0;
				setIsDragOver(false);
				const files = Array.from(e.dataTransfer.files ?? []);
				if (files.length > 0) onUpload(files);
			}}
		>
			{children}

			<If is={isDragOver}>
				<div className="absolute inset-0 z-30 rounded-3xl border-2 border-dashed border-th-accent-500 bg-th-accent-50/85 dark:bg-th-base/90 backdrop-blur-xs flex flex-col items-center justify-center gap-3 pointer-events-none">
					<div className="w-14 h-14 rounded-2xl bg-th-accent-500 text-white flex items-center justify-center shadow-lg">
						<UploadCloud size={28} />
					</div>
					<p className="text-sm font-bold text-th-accent-700 dark:text-th-accent-300">
						Отпустите файлы для загрузки
					</p>
				</div>
			</If>
		</div>
	);
};
