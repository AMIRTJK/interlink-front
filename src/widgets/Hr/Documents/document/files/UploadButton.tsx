import { useRef, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { cn } from "@shared/lib";
import { HINT_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { DOCUMENT_FILE_RULES, DOCUMENT_FILES_MAX } from "../../model";
import type { TFileUploads } from "./useFileUploads";

interface IProps {
  uploads: TFileUploads;
  className?: string;
}

const ACCEPT = DOCUMENT_FILE_RULES.ext.map((ext) => `.${ext}`).join(",");

export const UploadButton = ({ uploads: { add, canAdd, isFull }, className }: IProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    add([...(target.files ?? [])]);
    // Иначе тот же файл нельзя выбрать второй раз подряд.
    target.value = "";
  };

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        onChange={handleChange}
        aria-label="Выбор файлов"
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={!canAdd}
        className={cn(
          SECONDARY_BUTTON_CLASS,
          "h-9 w-full text-[13px] disabled:cursor-default disabled:opacity-50",
        )}
      >
        <Upload size={15} aria-hidden /> Загрузить файл
      </button>
      <p className={HINT_CLASS}>
        {isFull
          ? `Больше ${DOCUMENT_FILES_MAX} файлов к документу прикрепить нельзя.`
          : `Фотографии JPG, PNG, WebP или PDF, до ${DOCUMENT_FILE_RULES.maxMb} МБ каждый, не больше ${DOCUMENT_FILES_MAX} файлов.`}
      </p>
    </div>
  );
};
