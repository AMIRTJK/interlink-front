import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { If } from "@shared/ui";
import { MONTHS, WEEKDAYS, getDaysInMonth, getFirstDayOfMonth } from "../../lib";

const NAV_BTN_CLASS =
	"p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-th-raised text-gray-500 dark:text-slate-400 cursor-pointer";
const HEADER_BTN_CLASS =
	"flex items-center gap-0.5 text-xs font-bold text-gray-800 dark:text-slate-200 hover:text-th-accent-600 dark:hover:text-th-accent-400 px-1.5 py-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-th-raised cursor-pointer";

interface IProps {
	year: number;
	month: number;
	selectedDate: Date | null;
	onPrevMonth: () => void;
	onNextMonth: () => void;
	onMonthsClick: () => void;
	onYearsClick: () => void;
	onSelectDay: (day: number) => void;
}

export const DatePickerCalendar = ({
	year,
	month,
	selectedDate,
	onPrevMonth,
	onNextMonth,
	onMonthsClick,
	onYearsClick,
	onSelectDay,
}: IProps) => {
	const days = Array(getFirstDayOfMonth(year, month)).fill(null)
		.concat(Array.from({ length: getDaysInMonth(year, month) }, (_, i) => i + 1));

	return (
		<>
			<div className="flex items-center justify-between border-b border-gray-100 dark:border-th-raised/80 pb-2">
				<button type="button" aria-label="Предыдущий месяц" onClick={onPrevMonth} className={NAV_BTN_CLASS}>
					<ChevronLeft size={16} />
				</button>
				<div className="flex items-center gap-1">
					<button type="button" onClick={onMonthsClick} className={HEADER_BTN_CLASS}>
						{MONTHS[month]}
						<ChevronDown size={12} />
					</button>
					<button type="button" onClick={onYearsClick} className={HEADER_BTN_CLASS}>
						{year}
						<ChevronDown size={12} />
					</button>
				</div>
				<button type="button" aria-label="Следующий месяц" onClick={onNextMonth} className={NAV_BTN_CLASS}>
					<ChevronRight size={16} />
				</button>
			</div>

			<div className="grid grid-cols-7 gap-1 text-center">
				{WEEKDAYS.map((d) => (
					<span
						key={d}
						className="text-[10px] font-semibold text-gray-400 dark:text-slate-500 py-1"
					>
						{d}
					</span>
				))}

				{days.map((day, idx) => {
					const isSel =
						day !== null &&
						selectedDate &&
						selectedDate.getDate() === day &&
						selectedDate.getMonth() === month &&
						selectedDate.getFullYear() === year;
					return (
						<div
							key={idx}
							className="h-7 w-7 flex items-center justify-center m-auto"
						>
							<If is={day !== null}>
								<button
									type="button"
									onClick={() => onSelectDay(day!)}
									className={`h-7 w-7 flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer ${
										isSel
											? "bg-th-accent-600! text-white!"
											: "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-th-raised"
									}`}
								>
									{day}
								</button>
							</If>
						</div>
					);
				})}
			</div>
		</>
	);
};
