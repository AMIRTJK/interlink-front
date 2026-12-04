import { useEffect, useRef } from "react";

// Дата рождения: годы от текущего вниз — так нужный год ближе всего к началу списка.
const MIN_YEAR = 1930;
const MAX_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);

interface IProps {
	selectedYear: number;
	onSelect: (year: number) => void;
}

export const DatePickerYears = ({ selectedYear, onSelect }: IProps) => {
	const selectedRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		selectedRef.current?.scrollIntoView({ block: "center" });
	}, []);

	return (
		<>
			<span className="text-xs font-bold text-gray-800 dark:text-slate-200 text-center border-b border-gray-100 dark:border-th-raised/80 pb-2">
				Выберите год
			</span>
			<div className="grid grid-cols-4 gap-1.5 max-h-56 overflow-y-auto pr-1 text-center">
				{YEARS.map((y) => {
					const isSelected = y === selectedYear;
					return (
						<button
							type="button"
							key={y}
							ref={isSelected ? selectedRef : undefined}
							onClick={() => onSelect(y)}
							className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
								isSelected
									? "bg-th-accent-600! text-white!"
									: "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-th-raised"
							}`}
						>
							{y}
						</button>
					);
				})}
			</div>
		</>
	);
};
