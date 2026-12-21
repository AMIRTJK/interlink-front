import { useState, useEffect } from "react";
import { IApiFile } from "../lib";
import { IPptxSlide, IExcelSheet, TPreviewType } from "./types";
import {
	IMAGE_EXTENSIONS,
	DOCX_EXTENSIONS,
	XLSX_EXTENSIONS,
	PPTX_EXTENSIONS,
	VIDEO_EXTENSIONS,
	TEXT_EXTENSIONS,
	fetchFileBuffer,
	canRenderDirectly,
} from "./lib";
import { parsePptx } from "./parsePptx";
import { parseDocx, parseXlsx, parseText, downloadFile } from "./fileParsers";

const resolvePreviewType = (file: IApiFile | null): TPreviewType => {
	if (!file) return "none";
	const ext = file.extension.toLowerCase();
	if (IMAGE_EXTENSIONS.includes(ext)) return "image";
	if (ext === "pdf") return "pdf";
	if (VIDEO_EXTENSIONS.includes(ext)) return "video";
	if (PPTX_EXTENSIONS.includes(ext)) return "pptx";
	if (DOCX_EXTENSIONS.includes(ext)) return "html-doc";
	if (XLSX_EXTENSIONS.includes(ext)) return "html-xls";
	if (TEXT_EXTENSIONS.includes(ext)) return "text";
	return "none";
};

export const useFilePreview = (file: IApiFile | null) => {
	const previewType = resolvePreviewType(file);
	const isMediaType =
		previewType === "image" ||
		previewType === "pdf" ||
		previewType === "video";
	const isDirectMedia = Boolean(
		file && isMediaType && canRenderDirectly(file.preview_url),
	);
	const needsAsyncLoad = Boolean(
		file && previewType !== "none" && !isDirectMedia,
	);

	const [loadedBlobUrl, setLoadedBlobUrl] = useState<string | null>(null);
	const [htmlContent, setHtmlContent] = useState<string | null>(null);
	const [textContent, setTextContent] = useState<string | null>(null);
	const [pptxSlides, setPptxSlides] = useState<IPptxSlide[]>([]);
	const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
	const [excelSheets, setExcelSheets] = useState<IExcelSheet[]>([]);
	const [activeSheetIndex, setActiveSheetIndex] = useState(0);
	const [isLoading, setIsLoading] = useState(needsAsyncLoad);
	const [prevFile, setPrevFile] = useState<IApiFile | null>(file);

	if (prevFile !== file) {
		setPrevFile(file);
		setLoadedBlobUrl(null);
		setHtmlContent(null);
		setTextContent(null);
		setPptxSlides([]);
		setCurrentSlideIndex(0);
		setExcelSheets([]);
		setActiveSheetIndex(0);
		setIsLoading(needsAsyncLoad);
	}

	useEffect(() => {
		if (!file || !needsAsyncLoad) {
			return;
		}

		let cancelled = false;
		let activeUrl: string | null = null;

		const onFetchError = (err: unknown) => {
			if (!cancelled) {
				console.error("Не удалось загрузить предпросмотр вложения", err);
			}
		};

		const onFinally = () => {
			if (!cancelled) {
				setIsLoading(false);
			}
		};

		if (
			previewType === "image" ||
			previewType === "pdf" ||
			previewType === "video"
		) {
			fetchFileBuffer(file.preview_url, "blob")
				.then((response) => {
					const url = URL.createObjectURL(response.data);
					if (cancelled) {
						URL.revokeObjectURL(url);
						return;
					}
					activeUrl = url;
					setLoadedBlobUrl(url);
				})
				.catch(onFetchError)
				.finally(onFinally);
		} else if (previewType === "pptx") {
			parsePptx(file.preview_url || "", file.original_name)
				.then((slides) => {
					if (cancelled) return;
					setPptxSlides(slides);
					setCurrentSlideIndex(0);
				})
				.catch(onFetchError)
				.finally(onFinally);
		} else if (previewType === "html-doc") {
			parseDocx(file.preview_url || "")
				.then((html) => {
					if (!cancelled) setHtmlContent(html);
				})
				.catch(onFetchError)
				.finally(onFinally);
		} else if (previewType === "html-xls") {
			parseXlsx(file.preview_url || "")
				.then((sheets) => {
					if (cancelled) return;
					setExcelSheets(sheets);
					setActiveSheetIndex(0);
					setHtmlContent(sheets[0]?.html || "");
				})
				.catch(onFetchError)
				.finally(onFinally);
		} else if (previewType === "text") {
			parseText(file.preview_url || "")
				.then((txt) => {
					if (!cancelled) setTextContent(txt);
				})
				.catch(onFetchError)
				.finally(onFinally);
		}

		return () => {
			cancelled = true;
			if (activeUrl) {
				URL.revokeObjectURL(activeUrl);
			}
		};
	}, [file, previewType, needsAsyncLoad]);

	const blobUrl = isDirectMedia ? (file?.preview_url ?? null) : loadedBlobUrl;

	const handleDownload = () => {
		if (file) {
			downloadFile(file);
		}
	};

	const hasPreviewContent =
		!!blobUrl ||
		htmlContent !== null ||
		textContent !== null ||
		pptxSlides.length > 0;

	const showUnavailable =
		!isLoading && previewType !== "none" && !hasPreviewContent;

	return {
		blobUrl,
		htmlContent,
		setHtmlContent,
		textContent,
		pptxSlides,
		currentSlideIndex,
		setCurrentSlideIndex,
		excelSheets,
		activeSheetIndex,
		setActiveSheetIndex,
		previewType,
		isLoading,
		showUnavailable,
		handleDownload,
	};
};
