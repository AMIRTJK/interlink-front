import { Select } from "antd";
import type { IBlank } from "../../Settings/blanks/model";
import { PAGE_MARGINS, type TPageMargins } from "../../Documents/model";
import { MARGIN_LABELS, ZOOM_OPTIONS, type TZoom } from "../model";

interface IProps {
  isReadOnly: boolean;
  blanks: IBlank[];
  blankId: string | null;
  onBlankChange: (id: string | null) => void;
  margins: TPageMargins;
  onMarginsChange: (margins: TPageMargins) => void;
  zoom: TZoom;
  onZoomChange: (zoom: TZoom) => void;
}

const NO_BLANK = "none";
const MARGIN_OPTIONS = PAGE_MARGINS.map((value) => ({ value, label: MARGIN_LABELS[value] }));

const getBlankOptions = (blanks: IBlank[], blankId: string | null) => {
  const options = [
    { value: NO_BLANK, label: "Без бланка" },
    ...blanks.map(({ id, name }) => ({ value: id, label: name || "Бланк без названия" })),
  ];
  return blankId === null || blanks.some(({ id }) => id === blankId)
    ? options
    : [...options, { value: blankId, label: "Бланк удалён из настроек" }];
};

/** Настройки листа над холстом. */
export const PageSettings = ({
  isReadOnly,
  blanks,
  blankId,
  onBlankChange,
  margins,
  onMarginsChange,
  zoom,
  onZoomChange,
}: IProps) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-4 sm:px-6">
    <p className="text-xs text-slate-600 dark:text-slate-300">
      <b className="mr-2 font-semibold">A4</b>210 × 297 мм
    </p>
    <div className="flex min-w-0 flex-wrap gap-2">
      {!isReadOnly && (
        <>
          <Select
            aria-label="Фирменный бланк"
            value={blankId ?? NO_BLANK}
            options={getBlankOptions(blanks, blankId)}
            onChange={(value) => onBlankChange(value === NO_BLANK ? null : value)}
            className="w-52 max-w-full"
          />
          <Select
            aria-label="Поля страницы"
            value={margins}
            options={MARGIN_OPTIONS}
            onChange={onMarginsChange}
            className="w-40"
          />
        </>
      )}
      <Select
        aria-label="Масштаб"
        value={zoom}
        options={ZOOM_OPTIONS}
        onChange={onZoomChange}
        className="w-32"
      />
    </div>
  </div>
);
