import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
// `?worker&url`, а не `?url`: Vite собирает воркер в файл .js. Исходный .mjs
// часть веб-серверов отдаёт с неверным MIME-типом, и браузер его не запускает.
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?worker&url";
import openJpegWasmUrl from "pdfjs-dist/wasm/openjpeg.wasm?url";
import dingbatsFontUrl from "pdfjs-dist/standard_fonts/FoxitDingbats.pfb?url";
import symbolFontUrl from "pdfjs-dist/standard_fonts/FoxitSymbol.pfb?url";

// Файлы, которые pdf.js догружает по имени, только когда они встретились в
// документе: декодер JPEG 2000 (сканы) и два шрифта, для которых он не берёт
// системную замену. Имена собранных файлов содержат хеш, поэтому нужна карта.
const RESOURCE_URLS: Record<string, string> = {
  "openjpeg.wasm": openJpegWasmUrl,
  "FoxitDingbats.pfb": dingbatsFontUrl,
  "FoxitSymbol.pfb": symbolFontUrl,
};

class LocalResourceFactory {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    const url = RESOURCE_URLS[filename];
    if (!url) throw new Error(`pdf.js: файл ${filename} не входит в сборку`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`pdf.js: ${filename} — ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }
}

/** Общие параметры открытия документа: все ресурсы локальные, без интернета. */
export const PDF_DOCUMENT_OPTIONS = {
  useWorkerFetch: false,
  WasmFactory: LocalResourceFactory,
  StandardFontDataFactory: LocalResourceFactory,
};

/**
 * Вызывать после импорта `react-pdf`: при загрузке он сам записывает в
 * `workerSrc` заглушку, поэтому присваивание безусловное.
 */
export const configurePdfWorker = () => {
  GlobalWorkerOptions.workerSrc = workerUrl;
};

export const openPdfDocument = (data: ArrayBuffer) => {
  configurePdfWorker();
  return getDocument({ data, ...PDF_DOCUMENT_OPTIONS });
};
