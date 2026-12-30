import { useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";
import { toast, validateFile } from "@shared/lib";
import { HINT_CLASS, Segmented } from "../../common";
import {
  IMAGE_VALIDATION_OPTIONS,
  IMAGE_WIDTH_MIN,
  type IImageBlock,
  type TBlockPatch,
} from "../model";
import { ALIGN_SEGMENTS } from "./alignSegments";
import { compressImage } from "./compressImage";
import { RangeField } from "./RangeField";

interface IProps {
  block: IImageBlock;
  onChange: (patch: TBlockPatch) => void;
}

const ACCEPT = IMAGE_VALIDATION_OPTIONS.mime.join(",");

export const ImageFields = ({ block, onChange }: IProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    // Иначе повторный выбор того же файла не вызвал бы события.
    input.value = "";
    if (!file) return;
    const check = validateFile(file, IMAGE_VALIDATION_OPTIONS);
    if (!check.ok) {
      toast.error(check.error);
      return;
    }
    setIsProcessing(true);
    try {
      onChange({ src: await compressImage(file), fileName: file.name });
    } catch (error) {
      console.error("Не удалось обработать изображение", error);
      toast.error("Не удалось прочитать изображение. Выберите другой файл.");
    }
    setIsProcessing(false);
  };

  return (
    <>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3 transition-colors hover:border-th-accent-500 has-focus-visible:border-th-accent-500 has-focus-visible:ring-2 has-focus-visible:ring-th-accent-500/30 dark:border-th-higher">
        <ImagePlus
          size={18}
          aria-hidden
          className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
        />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium">
            {isProcessing
              ? "Обрабатываем…"
              : block.src
                ? "Заменить изображение"
                : "Выбрать изображение"}
          </span>
          <span className={HINT_CLASS}>PNG, JPG или WebP до {IMAGE_VALIDATION_OPTIONS.maxMb} МБ</span>
        </span>
        <input
          type="file"
          accept={ACCEPT}
          disabled={isProcessing}
          onChange={handleFile}
          className="sr-only"
        />
      </label>
      {/* У свободного блока ширину задаёт «Ширина блока», а картинка занимает её всю. */}
      {!block.placement && (
        <>
          <RangeField
            label="Ширина изображения"
            value={block.width}
            min={IMAGE_WIDTH_MIN}
            onChange={(width) => onChange({ width })}
          />
          <Segmented
            label="Выравнивание"
            value={block.align}
            segments={ALIGN_SEGMENTS}
            onChange={(align) => onChange({ align })}
          />
        </>
      )}
    </>
  );
};
