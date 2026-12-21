import { useMemo } from "react";
import { sanitizeHtml } from "@shared/lib";

interface IProps {
	htmlContent: string;
}

export const DocPreview = ({ htmlContent }: IProps) => {
	const safeHtml = useMemo(() => sanitizeHtml(htmlContent), [htmlContent]);
	return (
		<div className="w-full max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-th-raised p-6 bg-white text-left">
			<div
				className="file-preview-paper doc-mode"
				dangerouslySetInnerHTML={{ __html: safeHtml }}
			/>
		</div>
	);
};
