interface IProps {
  label: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
}

/** Ширина в процентах ползунком. */
export const RangeField = ({ label, value, min, onChange }: IProps) => (
  <label className="block text-xs text-slate-600 dark:text-slate-300">
    <span className="mb-1 flex justify-between gap-2">
      {label}
      <span className="font-medium tabular-nums">{Math.round(value)}%</span>
    </span>
    <input
      type="range"
      min={min}
      max={100}
      step={1}
      value={Math.round(value)}
      onChange={(e) => onChange(Number(e.target.value))}
      className="block w-full cursor-pointer accent-th-accent-600 outline-offset-4 outline-th-accent-500 focus-visible:outline-2"
    />
  </label>
);
