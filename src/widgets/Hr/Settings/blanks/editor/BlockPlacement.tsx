import { SECONDARY_BUTTON_CLASS } from "../../common";
import { PLACEMENT_WIDTH_MIN, type IPlacement, type TBlock } from "../model";
import { getFrameId, measureBlock, toMillimeters } from "./geometry";
import { RangeField } from "./RangeField";

interface IProps {
  block: TBlock;
  onPlace: (placement: IPlacement | null) => void;
}

export const BlockPlacement = ({ block, onPlace }: IProps) => {
  const { placement } = block;

  const release = () => {
    const metrics = measureBlock(document.getElementById(getFrameId(block.id)), block);
    if (metrics) onPlace(metrics.placement);
  };

  const resize = (current: IPlacement, width: number) =>
    onPlace({ ...current, width, x: Math.min(current.x, 100 - width) });

  const point = placement && toMillimeters(placement);
  return (
    <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-slate-500/5 p-3 dark:border-th-high/70">
      <h4 className="text-xs font-semibold">Положение на листе A4</h4>
      <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
        {point
          ? `Свободное размещение: ${point.x} мм слева, ${point.y} мм сверху.`
          : "Блок расположен в последовательности. Перетащите его на листе или включите свободное размещение."}
      </p>
      {placement && (
        <RangeField
          label="Ширина блока"
          value={placement.width}
          min={PLACEMENT_WIDTH_MIN}
          onChange={(width) => resize(placement, width)}
        />
      )}
      <button
        type="button"
        onClick={placement ? () => onPlace(null) : release}
        className={SECONDARY_BUTTON_CLASS}
      >
        {placement ? "Вернуть в последовательность" : "Свободное размещение"}
      </button>
    </div>
  );
};
