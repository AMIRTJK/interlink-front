import { MONTHS } from "../../lib";

interface IProps {
	year: number;
	selectedMonth: number;
	onSelect: (month: number) => void;
	onYearClick: () => void;
}

export const DatePickerMonths = ({ year, selectedMonth, onSelect, onYearClick }: IProps) => (
	<>
		<div className="flex justify-center border-b border-gray-100 dark:border-th-raised/80 pb-2">
			<button
				type="button"
				onClick={onYearClick}
				className="text-xs font-bold text-gray-800 dark:text-slate-200 hover:text-th-accent-600 dark:hover:text-th-accent-400 px-2 py-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-th-raised cursor-pointer"
			>
				{year}
			</button>
		</div>
		<div className="grid grid-cols-3 gap-1.5 py-1 text-center">
			{MONTHS.map((name, idx) => {
				const isSelected = idx === selectedMonth;
				return (
					<button
						type="button"
						key={name}
						onClick={() => onSelect(idx)}
						className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
							isSelected
								? "bg-th-accent-600! text-white!"
								: "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-th-raised"
						}`}
					>
						{name}
					</button>
				);
			})}
		</div>
	</>
);
