import { Suspense, type ComponentProps } from "react";
import { FilePreviewModal as LazyFilePreviewModal } from "./lazyModals";

/** Просмотр файла: код окна и разбор форматов грузятся при первом открытии. */
export const FilePreviewModal = (
	props: ComponentProps<typeof LazyFilePreviewModal>,
) => {
	if (!props.file) return null;

	return (
		<Suspense fallback={null}>
			<LazyFilePreviewModal {...props} />
		</Suspense>
	);
};
